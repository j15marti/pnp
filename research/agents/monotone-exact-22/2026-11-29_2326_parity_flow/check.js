const result=(function experiment(){
 const assert=(b,msg)=>{if(!b)throw Error(msg)}, stats={flowCalls:0,bfScans:0,liftScans:0,cycleRepairs:0,words:0,clauseChecks:0};
 let seed=7272026; const rnd=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n};
 function make(q,g=0){
  let edges=[];for(let a=0;a<q;a++)for(let j=0;j<3;j++)edges.push([a,q+(a+j)%q]);
  let V=2*q;
  for(let i=0;i<g;i++){let [a,b]=edges[i%edges.length];let u=V++,v=V++;edges[i%edges.length]=[a,u];edges.push([u,v],[u,v],[v,b]);}
  const inc=Array.from({length:V},()=>[]);edges.forEach(([a,b],i)=>{inc[a].push(i+1);inc[b].push(i+1)});
  assert(inc.every(a=>a.length===3),"degree");
  return inc.flatMap(a=>[a,a.map(x=>-x)]);
 }
 function acquire(F){
  let groups=new Map, occ=new Map;
  for(let c of F){if(c.length!==3||new Set(c.map(Math.abs)).size!==3||c.some(x=>!Number.isInteger(x)||!x))return null;let s=c[0]>0?1:-1;if(c.some(x=>x*s<0))return null;let key=c.map(Math.abs).sort((a,b)=>a-b).join(",");let mask=groups.get(key)||0;let bit=s>0?1:2;if(mask&bit)return null;groups.set(key,mask|bit);}
  if([...groups.values()].some(x=>x!==3))return null;
  let V=groups.size,inc=[...groups.keys()].map(s=>s.split(",").map(Number));
  inc.forEach((c,i)=>c.forEach(x=>{if(!occ.has(x))occ.set(x,[]);occ.get(x).push(i)}));
  if([...occ.values()].some(x=>x.length!==2))return null;
  let ids=[...occ.keys()].sort((a,b)=>a-b),edges=ids.map(x=>occ.get(x));
  let adj=Array.from({length:V},()=>[]);edges.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a)});
  let color=Array(V).fill(-1);
  for(let i=0;i<V;i++)if(color[i]<0){color[i]=0;let todo=[i];for(let k=0;k<todo.length;k++)for(let j of adj[todo[k]]){if(color[j]===color[todo[k]])return null;if(color[j]<0){color[j]=1-color[todo[k]];todo.push(j)}}}
  edges=edges.map(([a,b])=>color[a]===0?[a,b]:[b,a]);
  return {V,ids,edges,color,F};
 }
 function energy(A,x){let map=new Map(A.ids.map((id,i)=>[id,x[i]]));let E=0;for(let c of A.F){stats.clauseChecks++;if(!c.some(t=>map.get(Math.abs(t))===+(t>0)))E++}return E}
 function solve(A,guard,mask,target){
  stats.flowCalls++;let {V,edges,color}=A,n=edges.length,S=V,T=V+1,P=V+2,arcs=[],deg=Array(V).fill(0),baseParity=0,free=Array(V).fill(0),x=Array(n).fill(0);
  for(let i=0;i<n;i++){let [a,b]=edges[i];if(guard[i]===1){deg[a]++;deg[b]++;x[i]=1;baseParity^=mask[i]}else if(guard[i]===undefined){free[a]++;free[b]++;}}
  const add=(u,v,cap,c,p=0,id=-1)=>{let a={u,v,cap,c,p,id,f:0};arcs.push(a);return a}, phi=d=>+(d===0||d===3);
  for(let i=0;i<V;i++)for(let j=1;j<=free[i];j++)add(color[i]===0?S:i,color[i]===0?i:T,1,phi(deg[i]+j)-phi(deg[i]+j-1));
  for(let i=0;i<n;i++)if(guard[i]===undefined)add(...edges[i],1,0,mask[i],i);
  const res=()=>arcs.flatMap(a=>[...(a.f<a.cap?[{u:a.u,v:a.v,c:a.c,p:a.p,a,d:1}]:[]),...(a.f>0?[{u:a.v,v:a.u,c:-a.c,p:a.p,a,d:-1}]:[])]);
  function bf(R,start,all=false){let d=Array(P).fill(all?0:Infinity),pr=Array(P).fill(null);if(!all)d[start]=0;for(let k=0;k<P;k++){let change=false;for(let e of R){stats.bfScans++;if(d[e.u]+e.c<d[e.v]){d[e.v]=d[e.u]+e.c;pr[e.v]=e;change=true}}if(!change)return {d,pr};assert(k<P-1,"negative cycle")}return {d,pr}}
  let flow=0;
  for(;;){let {d,pr}=bf(res(),S);if(d[T]>=0||!Number.isFinite(d[T]))break;let t=T,steps=0;while(t!==S){let e=pr[t];assert(e&&++steps<=P,"path");e.a.f+=e.d;t=e.u;}flow++;}
  add(T,S,n,0).f=flow;
  let R=res(),pot=bf(R,0,true).d;
  let parity=()=>arcs.reduce((p,a)=>p^((a.f%2)*a.p),baseParity);
  if(parity()!==target){
   let adj=Array.from({length:P},()=>[]);
   for(let e of R){e.w=e.c+pot[e.u]-pot[e.v];assert(e.w>=0,"potential");adj[e.u].push(e);}
   let best=Infinity,walk=null;
   for(let s=0;s<P;s++){
    let d=Array(2*P).fill(Infinity),seen=Array(2*P).fill(false),prev=Array(2*P).fill(null);d[2*s]=0;
    for(let j=0;j<2*P;j++){let u=-1;for(let a=0;a<2*P;a++)if(!seen[a]&&(u<0||d[a]<d[u]))u=a;if(u<0||!Number.isFinite(d[u])||d[u]>=best)break;if(u===2*s+1){best=d[u];walk=[];while(u!==2*s){let [old,e]=prev[u];walk.push(e);u=old;}walk.reverse();break}seen[u]=true;for(let e of adj[u>>1]){stats.liftScans++;let v=2*e.v+((u&1)^e.p);if(d[u]+e.w<d[v]){d[v]=d[u]+e.w;prev[v]=[u,e]}}}
   }
   if(!walk)return null;
   // Decompose lifted closed walk at repeated original vertices.
   let vertices=[walk[0].u],stack=[],cycles=[];
   for(let e of walk){assert(vertices[vertices.length-1]===e.u,"walk");let j=vertices.indexOf(e.v);stack.push(e);if(j>=0){cycles.push(stack.slice(j));stack=stack.slice(0,j);vertices=vertices.slice(0,j+1)}else vertices.push(e.v);}
   let odd=cycles.find(c=>c.reduce((p,e)=>p^e.p,0)===1);
   assert(odd&&odd.reduce((s,e)=>s+e.w,0)===best,"optimal odd cycle");
   for(let e of odd)e.a.f+=e.d;
   stats.cycleRepairs++;
  }
  assert(parity()===target,"parity");
  for(let a of arcs){assert(a.f>=0&&a.f<=a.cap,"capacity");if(a.id>=0)x[a.id]=a.f}
  let balance=Array(P).fill(0);for(let a of arcs){balance[a.u]-=a.f;balance[a.v]+=a.f}assert(balance.every(v=>v===0),"circulation");
  let E=energy(A,x),cost=deg.reduce((s,d)=>s+phi(d),0)+arcs.reduce((s,a)=>s+a.c*a.f,0);
  // Slot optimality follows from global parity optimum; verify it explicitly.
  assert(E===cost,"energy cost");
  return {E,x};
 }
 function hist(A,guard,mask,target,K){
  // Priority queue represented by a list in finite test; bound via heap in theorem.
  let queue=[],out=[];let first=solve(A,guard,mask,target);if(first)queue.push({guard:{...guard},...first});let n=A.ids.length;
  while(queue.length&&out.length<K){queue.sort((a,b)=>b.E-a.E);let {guard:g,E,x}=queue.pop();out.push(E);let prefix={...g};for(let i=0;i<n;i++)if(prefix[i]===undefined){let next={...prefix,[i]:1-x[i]};let z=solve(A,next,mask,target);if(z)queue.push({guard:next,...z});prefix[i]=x[i];}}
  return out;
 }
 let results=[];
 for(let [q,g] of [[3,0],[3,1],[4,0],[4,1]]){
  let F=make(q,g),A=acquire(F);assert(A,"acquire");
  let n=A.ids.length, rows=[];
  for(let trial=0;trial<12;trial++){let guard={};for(let j=0;j<trial%5;j++)guard[rnd(n)]=rnd(2);let mask=Array.from({length:n},()=>rnd(7)%2);if(trial===0)mask.fill(0);
   for(let target=0;target<2;target++){let es=[];for(let w=0;w<(1<<n);w++){let x=Array.from({length:n},(_,i)=>(w>>i)&1);stats.words++;if(Object.entries(guard).some(([i,v])=>x[i]!==v)||x.reduce((p,v,i)=>p^(v*mask[i]),0)!==target)continue;es.push(energy(A,x));}es.sort((a,b)=>a-b);let z=solve(A,guard,mask,target);assert((z?z.E:Infinity)===(es[0]??Infinity),"exhaustive optimum");if(trial<3){let h=hist(A,guard,mask,target,7);assert(JSON.stringify(h)===JSON.stringify(es.slice(0,7)),"prefix counts")}rows.push({trial,target,E:z?.E??null,count:es.length});}
  }results.push({q,g,n,m:F.length,queries:rows.length,zero:rows.filter(z=>z.E===0).length,positive:rows.filter(z=>z.E>0).length,infeasible:rows.filter(z=>z.E===null).length});
 }
 for(let q of [8,16,32,64]){let F=make(q,2*q),A=acquire(F),n=A.ids.length;let guard={0:1,1:1,2:1},mask=Array.from({length:n},()=>rnd(7)%2);let before=stats.liftScans;let z0=solve(A,guard,mask,0),z1=solve(A,guard,mask,1);assert(z0&&z1,"growing");results.push({q,n,m:F.length,guardedE:[z0.E,z1.E],liftScans:stats.liftScans-before});}
 return {results,stats};
})(); console.log(JSON.stringify(result,null,2));
