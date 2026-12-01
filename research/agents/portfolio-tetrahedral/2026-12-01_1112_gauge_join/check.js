// Run from repository root using pinned compiler/corpus/registry; SHA-256 mandatory in Node.
function run(src,cor,reg,sha){
 const compile=new Function(src.slice(src.indexOf("function compile"),src.indexOf("function auditLocal"))+";return compile;")();
 const corpus=JSON.parse(cor),registry=JSON.parse(reg);
 const seq=n=>Array.from({length:n},(_,i)=>i),unique=a=>[...new Set(a)].sort((a,b)=>a-b);
 const assert=(v,m)=>{if(!v)throw Error(m)};
 function acquire(G){
  const {types,edges}=G,n=types.length,adj=seq(n).map(()=>[]),B=seq(n).map(()=>[]),p=seq(n).map(()=>-1),off=seq(n).map(()=>0);let id=0;
  for(const [a,b,s] of edges){const u=a>>2,v=b>>2;adj[u].push([v,s]);adj[v].push([u,s])}
  for(let i=0;i<n;i++)if(types[i]==="E"&&p[i]<0){p[i]=id++;const q=[i];for(const u of q)for(const [v,s] of adj[u])if(types[v]==="E"){const b=off[u]^s;if(p[v]<0){p[v]=p[u];off[v]=b;q.push(v)}else if(off[v]!==b)return null}}
  for(const [a,b,s] of edges){let u=a>>2,v=b>>2;if(types[u]==="B"&&types[v]==="B"){B[u].push([id,0]);B[v].push([id++,s])}else if(types[u]!==types[v]){if(types[u]==="E")[u,v]=[v,u];B[u].push([p[v],off[v]^s])}}
  return B.filter((_,i)=>types[i]==="B");
 }
 function project(B){
  let L=new Map();B.forEach((c,i)=>c.forEach(([v])=>{if(!L.has(v))L.set(v,[]);L.get(v).push(i)}));
  const par=seq(B.length);function root(i){while(par[i]!==i)i=par[i];return i}
  for(const a of L.values())if(a.length<=2)for(const i of a)par[root(i)]=root(a[0]);
  const groups=new Map();B.forEach((c,i)=>{let j=root(i);if(!groups.has(j))groups.set(j,[]);groups.get(j).push(c)});
  let F=[],checks=0,max=0;
  for(const C of groups.values()){const v=unique(C.flat().map(t=>t[0])),out=v.filter(j=>L.get(j).length>2);max=Math.max(max,v.length);if(v.length>16)return null;const S=new Set();for(let x=0;x<2**v.length;x++){checks++;if(C.every(c=>c.reduce((s,[j,b])=>s+(((x>>v.indexOf(j))&1)^b),0)===2)){let y=0;out.forEach((j,k)=>y|=((x>>v.indexOf(j))&1)<<k);S.add(y)}}F.push({v:out,R:[...S]})}
  return {F,checks,max};
 }
 function pin(f,j,b){const k=f.v.indexOf(j);if(k<0)return f;return {v:f.v.filter(x=>x!==j),R:f.R.filter(x=>((x>>k)&1)===b).map(x=>(x&((1<<k)-1))|((x>>(k+1))<<k))}}
 function elim(F,cap=5){
  let count=0,checks=0;
  while(!F.some(f=>!f.R.length)){
   F=F.filter(f=>f.R.length!==2**f.v.length);
   const I=new Map();F.forEach((f,i)=>f.v.forEach(v=>{if(!I.has(v))I.set(v,[]);I.get(v).push(i)}));
   let best=null;for(const [v,is] of I)if(is.length<=2){const u=unique(is.flatMap(i=>F[i].v));if(u.length<=cap&&(!best||u.length<best.u.length||u.length===best.u.length&&v<best.v))best={v,is,u}}
   if(!best)break;const {v,is,u}=best,out=u.filter(j=>j!==v),S=new Set();for(let x=0;x<2**u.length;x++){checks++;if(is.every(i=>{let y=0;F[i].v.forEach((j,k)=>y|=((x>>u.indexOf(j))&1)<<k);return F[i].R.includes(y)})){let y=0;out.forEach((j,k)=>y|=((x>>u.indexOf(j))&1)<<k);S.add(y)}}F=F.filter((_,i)=>!is.includes(i));F.push({v:out,R:[...S]});count++;
  }return {F,count,checks};
 }
 function solve(F){
  let clauses=[];for(const f of F){const S=new Set(f.R);for(let x=0;x<2**f.v.length;x++)if(!S.has(x))clauses.push(f.v.map((v,k)=>((x>>k)&1)?-(v+1):v+1))}
  const ncl=clauses.length;let nodes=0;function dfs(A){if(++nodes>20000)throw Error("cap");while(true){if(A.some(c=>!c.length))return false;if(!A.length)return true;const u=A.find(c=>c.length===1);if(!u)break;const l=u[0];A=A.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l))}const ct=new Map();A.forEach(c=>c.forEach(l=>ct.set(Math.abs(l),(ct.get(Math.abs(l))||0)+1)));const v=[...ct].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];return dfs([...A,[v]])||dfs([...A,[-v]])}
  let sat;try{sat=dfs(clauses)}catch(e){if(e.message!=="cap")throw e;sat=null}return {sat,nodes,ncl};
 }
 function gauge(F){const counts=new Map();for(const f of F){assert(f.R.every(x=>f.R.includes(x^((1<<f.v.length)-1))),"symmetry");for(const v of f.v)counts.set(v,(counts.get(v)||0)+1)}if(!counts.size)return {F,anchor:null};const anchor=[...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];return {F:F.map(f=>pin(f,anchor,0)),anchor}}
 const results=[];
 for(const id of ["JOINT-24","RANDOM-3CNF-40"]){
  const x=corpus.instances.find(x=>x.id===id),r=registry.instances.find(r=>r.source_cnf.alias===id),G=compile(x).network,bytes=JSON.stringify(G)+"\n";
  assert(bytes.length*8===r.N_bits,"length");if(sha)assert(sha(bytes)===r.sha256&&sha(x.dimacs)===r.source_cnf.sha256,"hash");
  const B=acquire(G),p=project(B),g=gauge(p.F),e=elim(g.F),s=solve(e.F);
  const source=solve(x.dimacs.trim().split("\n").slice(1).map(l=>{const ls=l.split(/\s+/).map(Number).filter(Boolean),v=unique(ls.map(z=>Math.abs(z)-1));return {v,R:seq(2**v.length).filter(w=>ls.some(l=>((w>>v.indexOf(Math.abs(l)-1))&1)===Number(l>0)))}}));
  // Independent native reference uses original unprojected B tables, with same single gauge.
  const raw=B.map(c=>{const v=unique(c.map(t=>t[0]));return {v,R:seq(2**v.length).filter(x=>c.reduce((s,[j,b])=>s+(((x>>v.indexOf(j))&1)^b),0)===2)}}),rawResult=solve(raw.map(f=>pin(f,g.anchor,0)));
  results.push({id,N:r.N_bits,sha:r.sha256,regions:p.F.length,high:unique(p.F.flatMap(f=>f.v)).length,regionMax:p.max,regionChecks:p.checks,anchor:g.anchor,eliminated:e.count,joinChecks:e.checks,residual:unique(e.F.flatMap(f=>f.v)).length,factors:e.F.length,s,source,rawResult});
  assert(s.sat===false&&source.sat===false,"decision "+JSON.stringify(results.at(-1)));
 }
 const pcm=[];for(const n of [4,6,8,12,18,24,48]){const F=seq(n).map(i=>({v:[(i+n-1)%n,i,(i+1)%n],R:[1,2,4]})),e=elim(F),s=solve(e.F);assert(s.sat===(n%3===0),"PCM");pcm.push({n,...s})}
 let seed=20261201;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/2**32*n)};let cases=0,sats=0,eContr=0,declined=0;
 for(let n=5;n<=11;n++)for(let t=0;t<30;t++){const types=seq(n).map(()=>rnd(3)===0?"E":"B"),used=seq(n).map(()=>0),edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if([1,2,n-1,n-2].includes(j-i))edges.push([4*i+used[i]++,4*j+used[j]++,rnd(2)]);const B=acquire({types,edges});if(!B){eContr++;continue}const p=project(B);if(!p){declined++;continue}const g=gauge(p.F),e=elim(g.F),s=solve(e.F);const raw=B.map(c=>{const v=unique(c.map(t=>t[0]));return {v,R:seq(2**v.length).filter(x=>c.reduce((s,[j,b])=>s+(((x>>v.indexOf(j))&1)^b),0)===2)}});assert(s.sat===solve(raw).sat,"random");cases++;sats+=Number(s.sat)}
 return {results,pcm,random:{cases,sats,eContr,declined}};
}
const fs=require('node:fs'),crypto=require('node:crypto'),b='research/coordination/';console.log(JSON.stringify(run(fs.readFileSync(b+'shared-eb-2026-11-27/compile.js','utf8'),fs.readFileSync(b+'shared-unsat-2026-11-27/benchmarks.json','utf8'),fs.readFileSync(b+'shared-eb-2026-11-27/instance-registry-v1.json','utf8'),s=>crypto.createHash('sha256').update(s,'ascii').digest('hex')),null,2));
