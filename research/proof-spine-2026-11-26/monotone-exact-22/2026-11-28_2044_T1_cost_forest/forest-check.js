// Independent exhaustive small-table min-marginal/merge checker
function verify(){
 let seed=20261128,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n},count={cases:0,combinations:0,minMarginals:0,merges:0,exact:0,nonexact:0,strict:0,finite:0};
 const min=(a)=>a.reduce((s,v)=>Math.min(s,v),Infinity);
 const compatible=(a,b,M)=>((a^b)&M)===0;
 function test(T,F){
  let adj=T.map(()=>[]);F.forEach(([i,j])=>{adj[i].push(j);adj[j].push(i)});
  const key=(i,j)=>T[i].M&T[j].M;
  function msg(i,j){let children=adj[i].filter(k=>k!==j).map(k=>[k,msg(k,i)]),out=new Map();for(let r of T[i].R){let c=r.c;for(let [k,d] of children)c+=d.get(r.x&key(k,i))??Infinity;let m=r.x&key(i,j);out.set(m,Math.min(out.get(m)??Infinity,c))}return out}
  let bounds=T.map((t,i)=>{let children=adj[i].map(k=>[k,msg(k,i)]);return t.R.map(r=>r.c+children.reduce((s,[k,d])=>s+(d.get(r.x&key(k,i))??Infinity),0))});
  let brute=T.map(t=>t.R.map(()=>Infinity)), best=Infinity, global=Infinity;
  function rec(a,c){if(a.length===T.length){count.combinations++;if(!F.every(([i,j])=>compatible(T[i].R[a[i]].x,T[j].R[a[j]].x,key(i,j))))return;best=Math.min(best,c);for(let i=0;i<a.length;i++)brute[i][a[i]]=Math.min(brute[i][a[i]],c);if(T.every((t,i)=>T.every((u,j)=>compatible(t.R[a[i]].x,u.R[a[j]].x,t.M&u.M))))global=Math.min(global,c);return}
   for(let i=0;i<T[a.length].R.length;i++)rec([...a,i],c+T[a.length].R[i].c)}
  rec([],0);
  for(let i=0;i<T.length;i++)for(let j=0;j<T[i].R.length;j++){count.minMarginals++;if(bounds[i][j]!==brute[i][j])throw Error("marginal")}
  if(min(bounds[0])!==best)throw Error("bound");
  let ri=true;for(let v=0;v<5;v++){let I=T.map((t,i)=>t.M&(1<<v)?i:-1).filter(i=>i>=0);if(!I.length)continue;let seen=new Set([I[0]]),q=[I[0]];for(let u of q)for(let w of adj[u])if(I.includes(w)&&!seen.has(w)){seen.add(w);q.push(w)}if(seen.size!==I.length)ri=false}
  if(ri){count.exact++;if(best!==global)throw Error("RI")}else count.nonexact++;
  if(best>global)throw Error("relax");if(Number.isFinite(best))count.finite++;
  return {best,global,ri}
 }
 for(let t=0;t<160;t++){let T=[];for(let i=0;i<4;i++){let M=0;while(!M||((M&(M-1))===0))M=rand(32);let R=[];for(let x=0;x<32;x++)if((x&~M)===0&&rand(7)<3)R.push({x,c:rand(5)});if(!R.length)R.push({x:0,c:0});T.push({M,R})}
 let F=[[0,1],[1,2],[2,3]],a=test(T,F);count.cases++;
 // Merge a middle edge by exact natural join, preserving disjoint cost ownership.
 let M=T[1].M|T[2].M,R=[];for(let x of T[1].R)for(let y of T[2].R)if(compatible(x.x,y.x,T[1].M&T[2].M))R.push({x:x.x|y.x,c:x.c+y.c});
 let z=test([T[0],{M,R},T[3]],[[0,1],[1,2]]);count.merges++;if(z.best<a.best||z.global!==a.global)throw Error("merge");if(z.best>a.best)count.strict++;
 }
 return count
}
console.log(JSON.stringify(verify(),null,2));
