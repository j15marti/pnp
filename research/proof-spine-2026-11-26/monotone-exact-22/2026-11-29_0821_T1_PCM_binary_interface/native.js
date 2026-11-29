"use strict";
// node native.js <pinned benchmarks.json> <pinned registry.json>
const fs=require("node:fs"),crypto=require("node:crypto");
const sha=s=>crypto.createHash("sha256").update(s,"ascii").digest("hex");
function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);
 if(h[0]!=="p"||h[1]!=="cnf"||h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[],parents=[];let next=n;
 const add=(a,id)=>{F.push(a);parents.push(id)};
 lines.forEach((line,i)=>{const a=line.split(/\s+/).map(Number);if(a.pop()!==0||a.some(l=>!Number.isInteger(l)||!l||Math.abs(l)>n))throw Error("bad clause");const id=i+1;if(a.length===0){let v=++next;add([v,v,v],id);add([-v,-v,-v],id)}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);add(a,id)}else{let prev=++next;add([a[0],a[1],prev],id);for(let j=2;j<a.length-2;j++){let t=++next;add([-prev,a[j],t],id);prev=t}add([-prev,a[a.length-2],a[a.length-1]],id)}});
 const types=[],used=[],edges=[],groups=new Map(),reps={},owners=[];
 const V=(t,owner)=>{types.push(t);used.push(0);owners.push(owner);return types.length-1};
 const P=v=>{if(used[v]>=4)throw Error("port overflow");return 4*v+used[v]++};
 const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E",["wire",a,b]));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B",["clause",parents[i],i,j,k]);for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length%2||O.length<2)throw Error("occurrence parity");reps[id]=O[0];if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E",["carrier",id]));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");seen.add(key);ports.add(a);ports.add(b)}
 if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 const network={format:"STRICT-EB4-v1",types,edges};
 return {network,source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}
function pilot(G,sha){
const n=4*G.types.length,adj=Array.from({length:n},()=>[]);let physicalChecks=0;const add=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};
for(const [a,b,s] of G.edges)add(a,b,s);
G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0)});
let rep=new Int32Array(n).fill(-1),sign=new Uint8Array(n);
for(let v=0;v<n;v++)if(rep[v]<0){let q=[v];rep[v]=v;for(let i=0;i<q.length;i++){let u=q[i];for(const [w,s] of adj[u]){physicalChecks++;let x=sign[u]^s;if(rep[w]<0){rep[w]=v;sign[w]=x;q.push(w)}else if(rep[w]!==v||sign[w]!==x)throw Error("inconsistent graph")}}}
for(const [a,b,s] of G.edges){physicalChecks++;if(rep[a]!==rep[b]||(sign[a]^sign[b])!==s)throw Error("wire")}
let F=[],D=new Map();let nativeRows=0;
G.types.forEach((t,i)=>{if(t==="E"){for(let j=1;j<4;j++){physicalChecks++;if(rep[4*i]!==rep[4*i+j]||sign[4*i]!==sign[4*i+j])throw Error("E")};return}let v=[...new Set([0,1,2,3].map(j=>rep[4*i+j]))].sort((a,b)=>a-b),R=[];for(let a=0;a<2**v.length;a++){let k=0;for(let j=0;j<4;j++){physicalChecks++;k+=((a>>v.indexOf(rep[4*i+j]))&1)^sign[4*i+j]}if(k===2)R.push(a)}nativeRows+=R.length;let key=JSON.stringify([v,R]);if(D.has(key))F[D.get(key)].owners.push(i);else {D.set(key,F.length);F.push({v,R,owners:[i]})}});
const count=F=>{let m=new Map();F.forEach(f=>f.v.forEach(v=>m.set(v,(m.get(v)||0)+1)));return m};
const anchor=[...count(F)].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];
function proj(a,V,S){return S.reduce((z,v,j)=>z|(((a>>V.indexOf(v))&1)<<j),0)}
function isBinary(f){if(!f.R.length||f.v.length<=2)return true;let R=new Set(f.R);for(let x=0;x<2**f.v.length;x++){if(R.has(x))continue;let rejected=false;for(let i=0;i<f.v.length&&!rejected;i++)for(let j=i;j<f.v.length&&!rejected;j++){let mask=(1<<i)|(1<<j);if(!f.R.some(y=>(y&mask)===(x&mask)))rejected=true}if(!rejected)return false}return true}
function arm(guard){
let fs=F.map(f=>{if(!guard||!f.v.includes(anchor))return {v:f.v.slice(),R:f.R.slice(),owners:f.owners.slice()};let i=f.v.indexOf(anchor),v=f.v.filter(x=>x!==anchor);return {v,R:f.R.filter(x=>!(x>>i&1)).map(x=>proj(x,f.v,v)),owners:f.owners.slice()}});
let steps=0,candidateScans=0,evals=0,replayPairs=0,peakRows=0,history=[];for(;;){peakRows=Math.max(peakRows,fs.reduce((a,f)=>a+f.R.length,0));let I=new Map();fs.forEach((f,i)=>f.v.forEach(v=>{if(!I.has(v))I.set(v,[]);I.get(v).push(i)}));let best=null;for(const [x,ids] of I){candidateScans++;if(ids.length>2)continue;let V=[...new Set(ids.flatMap(i=>fs[i].v))].sort((a,b)=>a-b);if(V.length>7)continue;if(!best||V.length<best.V.length||V.length===best.V.length&&x<best.x)best={x,ids,V}}if(!best||fs.some(f=>!f.R.length))break;
let {x,ids,V}=best,old=ids.map(i=>fs[i]),B=V.filter(v=>v!==x),R=new Set(),lift=new Map();
for(let a=0;a<2**V.length;a++){evals++;if(old.every(f=>f.R.includes(proj(a,V,f.v)))){let b=proj(a,V,B);R.add(b);if(!lift.has(b))lift.set(b,a)}}
let chk=new Set();
if(old.length===1){for(let a of old[0].R){replayPairs++;chk.add(proj(a,old[0].v,B))}}
else {let [f,g]=old,shared=f.v.filter(x=>g.v.includes(x));for(let a of f.R)for(let b of g.R){replayPairs++;if(proj(a,f.v,shared)!==proj(b,g.v,shared))continue;let z=0;B.forEach((v,i)=>{let j=f.v.indexOf(v);z|=(((j>=0?a>>j:b>>g.v.indexOf(v))&1)<<i)});chk.add(z)}}
if(chk.size!==R.size||[...chk].some(x=>!R.has(x)))throw Error("join checker");
let f={v:B,R:[...R].sort((a,b)=>a-b),owners:old.flatMap(f=>f.owners).sort((a,b)=>a-b)};
history.push({eliminated:x,parents:old.map(f=>f.owners),newOwner:f.owners,lift:[...lift]});
fs=fs.filter((_,i)=>!ids.includes(i));fs.push(f);steps++}
let bins=fs.filter(isBinary),non=fs.filter(f=>!isBinary(f)),residualHash=sha(JSON.stringify(fs)),histHash=sha(JSON.stringify(history));
return {guard:guard?{carrier:anchor,value:0,physicalPort:anchor}:null,steps,factors:fs.length,variables:count(fs).size,binaryFactors:bins.length,nonbinaryFactors:non.length,peakRows,candidateScans,evals,replayPairs,residualHash,histHash,empty:fs.some(f=>!f.R.length),history,fs}
}
let base=arm(false),guarded=arm(true);return {physicalChecks,nativeRows,rootFactors:F.length,rootVars:count(F).size,anchor,anchorOccurrences:count(F).get(anchor),base,guarded}
}
const corpus=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),registry=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));for(const id of corpus.primary){const x=corpus.instances.find(x=>x.id===id),g=compile(x),r=registry.instances.find(x=>x.alias==="EB-"+id),bytes=JSON.stringify(g.network)+"\n",m=JSON.stringify(g.source_map)+"\n";if(sha(bytes)!==r.sha256||bytes.length*8!==r.N_bits||sha(m)!==r.source_map_sha256||sha(x.dimacs)!==r.source_cnf.sha256)throw Error("authentication");const z=pilot(g.network,sha);fs.writeFileSync(id+".audit.json",JSON.stringify(z,null,2));console.log(id, r.sha256, r.N_bits, z.base.steps,z.guarded.steps,z.base.binaryFactors,z.guarded.binaryFactors);}
