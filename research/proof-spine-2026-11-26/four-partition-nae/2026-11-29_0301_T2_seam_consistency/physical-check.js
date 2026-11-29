// Independent physical and CNF check, load sparse.js functions without main (see report).
function physical(net,raw,expected){
 let n=net.types.length*4,adj=Array.from({length:n},()=>[]);function add(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 net.edges.forEach(([a,b,s])=>add(a,b,s));net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0)});
 let r=new Int32Array(n).fill(-1),z=new Uint8Array(n),steps=0;
 for(let i=0;i<n;i++)if(r[i]===-1){let Q=[i];r[i]=i;for(let h=0;h<Q.length;h++){let a=Q[h];for(let [b,s] of adj[a]){steps++;let v=z[a]^s;if(r[b]===-1){r[b]=i;z[b]=v;Q.push(b)}else if(r[b]!==i||z[b]!==v)throw Error("physical parity conflict")}}}
 let tag=new Map();for(let f of raw)for(let v of f.V){if(tag.has(r[v])&&tag.get(r[v])!==v)throw Error("noninjective tags");tag.set(r[v],v)}
 let list=[];
 for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){let pp=[0,1,2,3].map(j=>4*i+j),V=[...new Set(pp.map(v=>tag.get(r[v])))].sort((a,b)=>a-b);if(V.includes(undefined))throw Error("missing tag");let R=[];
 for(let w=0;w<16;w++){let vals=pp.map((_,k)=>(w>>k)&1);if(vals.reduce((a,b)=>a+b,0)!==2)continue;let A=new Map(),ok=true;for(let k=0;k<4;k++){let v=pp[k],t=tag.get(r[v]),u=vals[k]^z[v]^z[t];if(A.has(t)&&A.get(t)!==u)ok=false;A.set(t,u)}if(ok)R.push(V.reduce((s,v,k)=>s|(A.get(v)<<k),0))}
 list.push({V,R:[...new Set(R)].sort((a,b)=>a-b),owners:[i]})}
 let by=new Map();for(let f of list){let k=JSON.stringify([f.V,f.R]);if(by.has(k))by.get(k).owners.push(...f.owners);else by.set(k,f)}
 let initial=[...by.values()];if(JSON.stringify(initial)!==JSON.stringify(raw))throw Error("raw chart mismatch");
 // Independent, one private carrier at a time; exact projection and conjunction of same scopes.
 let F=initial.map(f=>({V:f.V.slice(),R:f.R.slice(),owners:f.owners.slice()})),elim=0;
 for(;;){let next=new Map();for(let f of F){let k=f.V.join(",");if(next.has(k)){let g=next.get(k);g.R=g.R.filter(w=>f.R.includes(w));g.owners.push(...f.owners)}else next.set(k,f)}F=[...next.values()].filter(f=>f.R.length!==2**f.V.length);
 let counts=new Map();for(let f of F)for(let v of f.V)counts.set(v,(counts.get(v)||0)+1);let v=[...counts].find(x=>x[1]===1)?.[0];if(v===undefined)break;
 let f=F.find(f=>f.V.includes(v)),j=f.V.indexOf(v);f.V.splice(j,1);f.R=[...new Set(f.R.map(w=>(w&((1<<j)-1))|((w>>(j+1))<<j)))].sort((a,b)=>a-b);elim++}
 function canon(F){return F.map(f=>JSON.stringify([f.V,f.R,f.owners.slice().sort((a,b)=>a-b)])).sort().join("\n")}
 if(canon(F)!==canon(expected))throw Error("projection mismatch");
 return {ports:n,steps,elim,rawMatch:true,projectionMatch:true,r,z,tag}
}
function cnfPilot(dimacs){
 let L=dimacs.trim().split("\n"),n=+L.shift().split(" ")[2],F=L.map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),checks=0,nodes=0;
 function solve(A){nodes++;let changed=true;while(changed){changed=false;for(let C of F){checks+=C.length;if(C.some(l=>A[Math.abs(l)]===(l>0?1:-1)))continue;let U=C.filter(l=>!A[Math.abs(l)]);if(!U.length)return null;if(U.length===1){A[Math.abs(U[0])]=U[0]>0?1:-1;changed=true}}}
 if(F.every(C=>C.some(l=>A[Math.abs(l)]===(l>0?1:-1))))return A;let x=A.findIndex((v,i)=>i>0&&!v);if(x<0)return null;for(let v of [1,-1]){let B=A.slice();B[x]=v;let W=solve(B);if(W)return W}return null}
 function feedback(start,residue){let A=Array(n+1).fill(start),moves=[],scans=0;function score(){let bad=0,zero=0;for(let C of F){let k=0,s=0;for(let l of C){scans++;if(A[Math.abs(l)]===(l>0?1:-1)){k++;s+=l>0?1:-1}}if(k===0)bad++;else if(s%3===0)zero++;}return[bad,zero]}
 let score0=score(),startBad=score0[0];for(;;){let best=null;for(let i=1;i<=n;i++){A[i]*=-1;let [bad,z]=score();A[i]*=-1;if(bad<score0[0]&&(!best||bad<best.bad||(bad===best.bad&&residue&&z<best.z)))best={i,bad,z}}if(!best)break;A[best.i]*=-1;score0=[best.bad,best.z];moves.push(best.i)}return{startBad,end:score0[0],moves,scans}}
 let W=solve(Array(n+1).fill(0));return {status:W?"SAT":"UNSAT",nodes,checks,feedback:[-1,1].map(start=>({start,table:feedback(start,false),residue:feedback(start,true)}))}
}
module.exports={physical,cnfPilot};
