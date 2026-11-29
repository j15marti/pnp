// node verify.js registry.json compile.js benchmarks.json direct-results.json
const fs=require("node:fs"),crypto=require("node:crypto");
function check(compile,registry,corpus,data,hash){
 const sort=a=>[...new Set(a)].sort((a,b)=>a-b),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const results=[];
 for(const R of data.results){
 const I=corpus.instances.find(i=>i.id===R.name),G=compile(I).network,s=JSON.stringify(G)+"\n";
 if(hash&&hash(s)!==R.sha256)throw Error("hash");if(s.length*8!==R.N||registry.instances.find(x=>x.alias==="EB-"+R.name).sha256!==R.sha256)throw Error("registry");
 const adj=Array.from({length:G.types.length*4},()=>[]);let arcs=0;function link(a,b,c){adj[a].push([b,c]);adj[b].push([a,c]);arcs+=2}
 G.edges.forEach(e=>link(...e));G.types.forEach((t,v)=>{if(t==="E")for(let j=1;j<4;j++)link(4*v,4*v+j,0)});
 const root=new Int32Array(adj.length).fill(-1),sign=new Uint8Array(adj.length);let traversals=0;for(let p=0;p<adj.length;p++)if(root[p]<0){root[p]=p;let q=[p];for(let i=0;i<q.length;i++)for(const [v,s] of adj[q[i]]){traversals++;let c=sign[q[i]]^s;if(root[v]===-1){root[v]=p;sign[v]=c;q.push(v)}else if(root[v]!==p||sign[v]!==c)throw Error("edge");}}
 const f=new Map();G.types.forEach((t,v)=>{if(t!=="B")return;let ports=[0,1,2,3].map(i=>4*v+i),u=sort(ports.map(p=>root[p]));let T=Array.from({length:2**u.length},(_,a)=>Number(ports.map(p=>((a>>u.indexOf(root[p]))&1)^sign[p]).reduce((s,z)=>s+z,0)===2));if(!T.every(Boolean))f.set(v,{u,T})});
 let lookups=0,scans=0,maxTable=0;const value=(z,assignment)=>{lookups++;return z.T[z.u.reduce((s,w,i)=>s+(assignment.get(w)<<i),0)]};
 for(const t of R.trace){let parents=[];for(const [id,z] of f){scans++;if(z.u.includes(t.v))parents.push(id)}if(!eq(sort(parents),sort(t.parents)))throw Error("complete bucket");let b=parents.map(i=>f.get(i)),u=sort(b.flatMap(z=>z.u)).filter(w=>w!==t.v);if(!eq(u,t.u)||f.has(t.id))throw Error("scope");maxTable=Math.max(maxTable,t.T.length);for(let a=0;a<2**u.length;a++){const x=new Map(u.map((w,i)=>[w,(a>>i)&1]));const allowed=[];for(let k=0;k<2;k++){x.set(t.v,k);if(b.every(z=>value(z,x)))allowed.push(k)}if(Number(allowed.length>0)!==t.T[a]||(allowed.length&&!allowed.includes(t.lift[a])))throw Error("projection/lift")}parents.forEach(i=>f.delete(i));if(!t.T.every(Boolean))f.set(t.id,{u,T:t.T})}
 const vars=sort([...f.values()].flatMap(z=>z.u));if(!eq(vars,R.vars)||f.size!==R.factors)throw Error("residual");
 const W=R.geometry.W.map(a=>a.reduce((s,i)=>s|(1n<<BigInt(i)),0n));let piv=new Map();for(let w of W){let x=w;while(x){const i=x.toString(2).length-1;if(piv.has(i))x^=piv.get(i);else{piv.set(i,x);break}}if(!x)throw Error("dependent W")}
 let checks=0;for(const z of f.values()){const shifts=W.map(w=>z.u.reduce((s,v,i)=>s+((Number((w>>BigInt(vars.indexOf(v)))&1n))<<i),0));for(let i=0;i<W.length;i++)for(let j=0;j<i;j++)for(let a=0;a<z.T.length;a++){checks++;if(z.T[a]^z.T[a^shifts[i]]^z.T[a^shifts[j]]^z.T[a^shifts[i]^shifts[j]])throw Error("fiber replay")}}
 // Exact companion CNF DPLL, separate from native source-only work. No labels used.
 const clauses=I.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));let nodes=0,clauseChecks=0;
 function solve(x){nodes++;while(true){let unit=0,done=true,best=null;for(const c of clauses){clauseChecks++;let rest=[],sat=false;for(const l of c){let v=x[Math.abs(l)];if(v!==0&&v===Math.sign(l)){sat=true;break}if(v===0)rest.push(l)}if(sat)continue;done=false;if(!rest.length)return false;if(rest.length===1){unit=rest[0];break}if(!best||rest.length<best.length)best=rest}if(done)return true;if(unit){x[Math.abs(unit)]=Math.sign(unit);continue}let v=Math.abs(best[0]);for(const s of [1,-1]){let y=x.slice();y[v]=s;if(solve(y))return true}return false}}
 let sat=solve(new Int8Array(I.nvars+1));
 results.push({name:R.name,arcs,traversals,bucketScans:scans,tableLookups:lookups,maxTable,independentFiberChecks:checks,rank:W.length,companionCNF:{sat,nodes,clauseChecks}});
 }return results;
}
const [r,c,b,d]=process.argv.slice(2).map(p=>fs.readFileSync(p,"utf8"));const compile=new Function(c.slice(0,c.indexOf("if(process.argv")).replace('const fs=require("node:fs");', "")+";return compile;")();console.log(JSON.stringify(check(compile,JSON.parse(r),JSON.parse(b),JSON.parse(d),s=>crypto.createHash("sha256").update(s).digest("hex")),null,2));
