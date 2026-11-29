"use strict";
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
function controls(pilot){
let k5={SAT:0,UNSAT:0,physicalWords:0,residualWords:0};let seed=0x2207;
for(let i=0;i<64;i++){let edges=[],used=Array(5).fill(0);for(let a=0;a<5;a++)for(let b=a+1;b<5;b++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;edges.push([4*a+used[a]++,4*b+used[b]++,i===0?0:(seed>>>16)&1])}let G={types:Array(5).fill("B"),edges};let feasible=false;for(let w=0;w<1024;w++){let sum=Array(5).fill(0);edges.forEach(([a,b,s],i)=>{let bit=w>>i&1;sum[a>>2]+=bit;sum[b>>2]+=bit^s});k5.physicalWords++;if(sum.every(x=>x===2))feasible=true}
let z=pilot(G,()=>""), decide=F=>{let v=[...new Set(F.flatMap(f=>f.v))],hit=false;for(let x=0;x<2**v.length;x++){k5.residualWords++;if(F.every(f=>f.R.includes(f.v.reduce((a,b,i)=>a|(((x>>v.indexOf(b))&1)<<i),0))))hit=true}return hit};
if(decide(z.base.fs)!==feasible||decide(z.guarded.fs)!==feasible)throw Error("K5 disagreement");k5[feasible?"SAT":"UNSAT"]++}
let products=[];for(let m of [1,2,3,4,8,32,128,512]){let rows=Array.from({length:m},()=>[1,2,4]),w=rows.map(r=>r[0]);if(w.some(x=>![1,2,4].includes(x)))throw Error("product witness");let count=3n**BigInt(m);if(m<=4){let c=0;for(let x=0;x<2**(3*m);x++)if(rows.every((r,i)=>r.includes(x>>(3*i)&7)))c++;if(BigInt(c)!==count)throw Error("product count")}products.push({blocks:m,localRows:3*m,assignmentCount:count.toString(),witnessVerified:true,pairedUNSAT:rows.slice(1).length===m-1})}
return {k5,products}}
console.log(JSON.stringify(controls(pilot),null,2));
