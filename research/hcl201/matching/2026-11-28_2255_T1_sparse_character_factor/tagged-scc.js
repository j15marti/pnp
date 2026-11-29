function tagged(G,target){
 const {n,edges}=G;let cost={augmentVisits:0,sccVisits:0,arcScans:0,walkArcs:0,xor:0},adj=Array.from({length:n},()=>[]);
 for(let [i,j,t] of edges)adj[i].push([j,BigInt("0x"+t)]);
 const matchR=new Int32Array(n).fill(-1);
 function aug(i,seen){for(const [j,t] of adj[i]){cost.augmentVisits++;if(seen[j])continue;seen[j]=1;if(matchR[j]<0||aug(matchR[j],seen)){matchR[j]=i;return true}}return false}
 for(let i=0;i<n;i++)if(!aug(i,new Uint8Array(n)))return {status:"NO-PERFECT-MATCHING",cost};
 const M=new Int32Array(n);for(let j=0;j<n;j++)M[matchR[j]]=j;
 const get=(i,j)=>adj[i].find(a=>a[0]===j)[1],mt=Array.from(M,(j,i)=>get(i,j)),base=mt.reduce((x,y)=>x^y,0n);
 const D=adj.map((a,i)=>a.map(([j,t])=>[matchR[j],t^mt[i]])),rev=Array.from({length:n},()=>[]);
 for(let i=0;i<n;i++)for(let [j,t] of D[i])rev[j].push([i,t]);
 let seen=new Uint8Array(n),ord=[];function dfs(i){seen[i]=1;for(const [j] of D[i]){cost.sccVisits++;if(!seen[j])dfs(j)}ord.push(i)}
 for(let i=0;i<n;i++)if(!seen[i])dfs(i);let cid=new Int32Array(n).fill(-1),comps=[];
 function back(i,k){cid[i]=k;comps[k].push(i);for(const [j] of rev[i]){cost.sccVisits++;if(cid[j]<0)back(j,k)}}
 for(let i of ord.reverse())if(cid[i]<0){comps.push([]);back(i,comps.length-1)}
 const candidates=[],componentAudit=[];
 for(let k=0;k<comps.length;k++){
  let C=comps[k],r=C[0],p=new Map([[r,0n]]),parent=new Map(),q=[r];
  for(let a=0;a<q.length;a++){let u=q[a];for(let [v,t] of D[u]){cost.arcScans++;if(cid[v]===k&&!p.has(v)){p.set(v,p.get(u)^t);parent.set(v,u);q.push(v)}}}
  let ret=new Map([[r,-1]]),bq=[r];for(let a=0;a<bq.length;a++){let u=bq[a];for(let [v] of rev[u]){cost.arcScans++;if(cid[v]===k&&!ret.has(v)){ret.set(v,u);bq.push(v)}}}
  let delta=0n,offender=null,rank2=false;
  for(let u of C)for(let [v,t] of D[u])if(cid[v]===k){cost.arcScans++;let d=p.get(u)^t^p.get(v);if(d){if(!delta){delta=d;offender=[u,v]}else if(d!==delta)rank2=true}}
  componentAudit.push({vertices:C,delta:delta.toString(16),rank:rank2?">=2":delta?1:0,potentials:C.map(u=>[u,p.get(u).toString(16)])});
  if(rank2)return {status:"UNKNOWN-HIGH-TAG-RANK",cost,componentAudit};
  if(!delta)continue;
  function rootPath(u){let a=[u];while(u!==r){u=parent.get(u);a.push(u)}return a.reverse()}
  function returnPath(u){let a=[];while(u!==r){u=ret.get(u);a.push(u)}return a}
  let [u,v]=offender,walks=[rootPath(u).concat([v],returnPath(v)),rootPath(v).concat(returnPath(v))],cycle=null;
  for(let walk of walks){let stack=[],pos=new Map();for(let x of walk){if(pos.has(x)){let i=pos.get(x),cy=stack.slice(i),tag=0n;for(let j=0;j<cy.length;j++){let a=cy[j],b=cy[(j+1)%cy.length];tag^=get(a,M[b])^mt[a];cost.walkArcs++}if(tag===delta){cycle=cy;break}for(let j=stack.length-1;j>i;j--)pos.delete(stack[j]);stack.length=i+1}else{pos.set(x,stack.length);stack.push(x)}}if(cycle)break}
  if(!cycle)throw Error("no cycle");candidates.push({delta,cycle});
 }
 // Deterministic GF2 elimination with reconstruction of selected component cycles.
 let basis=new Map();const low=x=>{let i=0;while(!(x&1n)){x>>=1n;i++}return i};
 function reduce(x,c=0n){while(x){let i=low(x);if(!basis.has(i))break;let b=basis.get(i);x^=b.x;c^=b.c;cost.xor++}return{x,c}}
 candidates.forEach((z,i)=>{let a=reduce(z.delta,1n<<BigInt(i));if(a.x)basis.set(low(a.x),a)});
 let need=BigInt("0x"+target)^base,a=reduce(need),cols=candidates.map(x=>({delta:x.delta.toString(16),cycle:x.cycle}));
 let cert={M:Array.from(M),base:base.toString(16),componentAudit,cols,rank:basis.size,cost};
 if(a.x)return {...cert,status:"UNSAT",remainder:a.x.toString(16)};
 let out=Array.from(M);candidates.forEach((z,i)=>{if(a.c&(1n<<BigInt(i)))z.cycle.forEach((u,j)=>out[u]=M[z.cycle[(j+1)%z.cycle.length]])});
 return {...cert,status:"SAT",out,selected:a.c.toString(16)};
}

function exhaustive(G){let adj=Array.from({length:G.n},()=>[]),tags=new Set(),count=0;G.edges.forEach(([i,j,t])=>adj[i].push([j,BigInt("0x"+t)]));function rec(i,used,s){if(i===G.n){count++;tags.add(s.toString(16));return}for(let [j,t] of adj[i])if(!(used&(1<<j)))rec(i+1,used|(1<<j),s^t)}rec(0,0,0n);return {count,tags:[...tags].sort()}}

function check(G,target,r){
 if(r.status==="SAT"){let used=new Set(),t=0n;for(let i=0;i<G.n;i++){let j=r.out[i],e=G.edges.find(e=>e[0]===i&&e[1]===j);if(!e||used.has(j))return false;used.add(j);t^=BigInt("0x"+e[2])}return t.toString(16)===BigInt("0x"+target).toString(16)}
 if(r.status!=="UNSAT")return null;
 // Independent check: use all permitted arcs within a checked SCC partition,
 // check source-to-source matching tags modulo independently built delta span,
 // and check that target does not lie in that span. A topological order of
 // intercomponent arcs must exist (verify acyclicity).
 const n=G.n,M=r.M,inv=new Map(M.map((j,i)=>[j,i]));if(inv.size!==n)return false;
 let map=new Map(G.edges.map(([i,j,t])=>[i+":"+j,BigInt("0x"+t)])),mt=M.map((j,i)=>map.get(i+":"+j));if(mt.some(x=>x===undefined))return false;
 let cid=new Int32Array(n).fill(-1),pot=Array(n),ds=[],cross=[];
 for(let [k,c] of r.componentAudit.entries()){ds.push(BigInt("0x"+c.delta));for(let [u,p] of c.potentials){if(cid[u]>=0)return false;cid[u]=k;pot[u]=BigInt("0x"+p)}}if(cid.some(x=>x<0))return false;
 let graph=ds.map(()=>new Set()),indeg=ds.map(()=>0);
 for(let [i,j,t] of G.edges){let u=inv.get(j),a=cid[i],b=cid[u];if(a===b){let d=BigInt("0x"+t)^mt[i]^pot[i]^pot[u];if(d!==0n&&d!==ds[a])return false}else if(!graph[a].has(b)){graph[a].add(b);indeg[b]++}}
 let q=[];indeg.forEach((x,i)=>{if(!x)q.push(i)});for(let i=0;i<q.length;i++)for(let j of graph[q[i]])if(--indeg[j]===0)q.push(j);if(q.length!==ds.length)return false;
 // Different GE orientation (highest pivot) checks the outer affine support.
 const B=new Map();function red(x){while(x){let k=x.toString(2).length-1;if(!B.has(k))return x;x^=B.get(k)}return x}for(let d of ds){d=red(d);if(d)B.set(d.toString(2).length-1,d)}
 let need=BigInt("0x"+target)^mt.reduce((a,b)=>a^b,0n);return red(need)!==0n;
}
module.exports={tagged,exhaustive,check};
