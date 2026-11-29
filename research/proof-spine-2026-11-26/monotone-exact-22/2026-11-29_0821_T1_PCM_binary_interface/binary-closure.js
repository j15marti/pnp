"use strict";
// node binary-closure.js JOINT-24.audit.json
function close(F){
let vars=[...new Set(F.flatMap(f=>f.v))].sort((a,b)=>a-b),m=new Map(vars.map((v,i)=>[v,i])),n=vars.length,removed=0,rounds=[],certs=[];
const literal=(v,b)=>2*m.get(v)+b;
for(let k=0;k<=F.reduce((a,f)=>a+f.R.length,0)+1;k++){let g=Array.from({length:2*n},()=>new Map()),edges=0,tests=0;const add=(a,b,p)=>{if(!g[a].has(b)){g[a].set(b,p);edges++}};
if(F.some(f=>!f.R.length))return {decision:"UNSAT",rounds,removed,certs};
F.forEach((f,fi)=>{for(let i=0;i<f.v.length;i++)for(let j=i;j<f.v.length;j++)for(let a=0;a<2;a++)for(let b=0;b<2;b++){if(i===j&&a!==b)continue;tests++;if(!f.R.some(x=>(x>>i&1)===a&&(x>>j&1)===b)){let p=literal(f.v[i],a),q=literal(f.v[j],b),w={owner:f.owners,i,j,a,b};add(p,q^1,w);add(q,p^1,w)}}});
let reach=g.map((_,s)=>{let p=new Map([[s,null]]),q=[s];for(let i=0;i<q.length;i++)for(let [v,w] of g[q[i]]){tests++;if(!p.has(v)){p.set(v,[q[i],w]);q.push(v)}}return p});
const path=(a,b)=>{let P=[];while(a!==b){let [p,w]=reach[a].get(b);P.push([vars[p>>1],p&1,vars[b>>1],b&1,w]);b=p}return P.reverse()};
for(let i=0;i<n;i++)if(reach[2*i].has(2*i+1)&&reach[2*i+1].has(2*i)){certs.push({contradiction:vars[i],paths:[path(2*i,2*i+1),path(2*i+1,2*i)]});rounds.push({edges,tests,removed:0});return {decision:"UNSAT",rounds,removed,certs}}
let next=[],delta=0;for(let f of F){let R=[];for(let x of f.R){let L=f.v.map((v,i)=>literal(v,x>>i&1)),bad=null;for(let a of L)for(let b of L){tests++;if(reach[a].has(b^1)&&!bad)bad=[a,b^1]}if(bad){delta++;certs.push({owner:f.owners,row:x,path:path(...bad)})}else R.push(x)}next.push({...f,R})}
rounds.push({edges,tests,removed:delta});removed+=delta;if(next.some(f=>!f.R.length))return {decision:"UNSAT",rounds,removed,certs};if(!delta)return {decision:"UNKNOWN",rounds,removed,certs};F=next
}throw Error("round cap")}
const fs=require("node:fs"),z=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));console.log(JSON.stringify(close(z.guarded.fs),null,2));
