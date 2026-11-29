// Reproduce: node check.js <pinned compile.js> <pinned benchmarks.json> results.json
const fs=require('node:fs');const cp=fs.readFileSync(process.argv[2],'utf8');const compiler=new Function(cp.slice(cp.indexOf('function compile('),cp.indexOf('function auditLocal('))+';return compile;')();
function checkAdapter(G,c){
 const P=G.types.length*4,adj=Array.from({length:P},()=>[]),add=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s])};
 G.edges.forEach(e=>add(...e));G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0)});
 let comp=new Int32Array(P).fill(-1),sg=new Uint8Array(P);let edges=0;
 for(let r=0;r<P;r++)if(comp[r]<0){comp[r]=r;let q=[r];for(let j=0;j<q.length;j++)for(const [b,s] of adj[q[j]]){edges++;let t=sg[q[j]]^s;if(comp[b]<0){comp[b]=r;sg[b]=t;q.push(b)}else if(comp[b]!==r||sg[b]!==t)throw Error("bad edge BFS")}}
 const root=new Map();c.rootPorts.forEach((p,i)=>{if(root.has(comp[p]))throw Error("alias");root.set(comp[p],i)});
 const T=new Map(),key=t=>JSON.stringify([t.V,t.R]),uniq=a=>[...new Set(a)].sort((a,b)=>a-b);
 G.types.forEach((t,i)=>{if(t!=="B")return;let ps=[0,1,2,3].map(j=>4*i+j),vs=ps.map(p=>root.get(comp[p])),V=uniq(vs),R=[];for(let z=0;z<2**V.length;z++){let sum=0;ps.forEach((p,j)=>{let v=vs[j];if(v===undefined)throw Error("missing representative");sum+=((z>>V.indexOf(v))&1)^sg[p]^sg[c.rootPorts[v]]});if(sum===2)R.push(z)}let row={V,R,owners:[i]},k=key(row);if(T.has(k))T.get(k).owners.push(i);else T.set(k,row)});
 let W=[...T.values()],tests=0;const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 for(const L of c.log){let parents=W.filter(t=>t.V.includes(L.v));if(!same(parents,L.parents))throw Error("parent/occurrence mismatch");let all=uniq(parents.flatMap(t=>t.V)),V=all.filter(v=>v!==L.v),R=new Set();if(!same(V,L.V))throw Error("scope mismatch");const project=(z,V)=>V.reduce((m,v,i)=>m|(((z>>all.indexOf(v))&1)<<i),0);
 for(let z=0;z<2**all.length;z++){tests++;if(parents.every(t=>t.R.includes(project(z,t.V))))R.add(project(z,V))}
 if(!same(uniq([...R]),L.R))throw Error("projection mismatch");
 for(const z of L.R){let a=L.lifts[z];if(!a||!parents.every((t,i)=>t.R.includes(a[i])))throw Error("lift row");let vals=new Map();parents.forEach((t,i)=>t.V.forEach((v,j)=>{let x=(a[i]>>j)&1;if(vals.has(v)&&vals.get(v)!==x)throw Error("lift conflict");vals.set(v,x)}));if(V.some((v,j)=>vals.get(v)!==((z>>j)&1)))throw Error("lift target")}
 W=W.filter(t=>!t.V.includes(L.v));if(R.size!==2**V.length)W.push({V,R:uniq([...R]),owners:parents.flatMap(t=>t.owners)});
 }
 let U=W.map(t=>({...t,V:t.V.map(v=>c.ids.indexOf(v))}));if(!same(U,c.T))throw Error("final chart");
 return {BFSDirectedEdges:edges,joinAssignments:tests,joins:c.log.length};
}
function replay(c,events){
 const n=c.n,unit=Array.from({length:n},(_,j)=>1n<<BigInt(j+1)),cost={rows:0,bitXors:0,passes:0},encode=x=>((BigInt(x)&((1n<<BigInt(n))-1n))<<1n)|(BigInt(x)>>BigInt(n));
 const odd=x=>{let y=0;for(;x;x>>=1)y^=x&1;return y};
 function solve(T,seed,guard){
 let D=T.map(t=>t.R.slice()),B=Array(n).fill(0n);
 const normal=x=>{for(let j=n-1;j>=0;j--)if(B[j]&&(x&unit[j])){x^=B[j];cost.bitXors++}return x};
 const add=x=>{x=normal(x);if(x===1n)return false;if(x!==0n){let j=n-1;while(!(x&unit[j]))j--;B[j]=x}return true};
 for(const x of seed)if(!add(x))return null;
 if(guard)D[guard[0]]=[guard[1]];
 for(;;){cost.passes++;for(let i=0;i<T.length;i++){if(!D[i].length)return null;const V=T[i].V;for(let m=1;m<2**V.length;m++){const z=odd(m&D[i][0]);cost.rows+=D[i].length;if(D[i].every(a=>odd(m&a)===z)){let w=BigInt(z);V.forEach((v,j)=>{if(m&(1<<j))w^=unit[v]});if(!add(w))return null}}}
 let changed=false;const red=unit.map(normal);for(let i=0;i<T.length;i++){const V=T[i].V,C=[];for(let m=1;m<2**V.length;m++){let w=0n;V.forEach((v,j)=>{if(m&(1<<j))w^=red[v]});if(w<=1n)C.push([m,Number(w)])}const before=D[i].length;D[i]=D[i].filter(a=>{cost.rows++;return C.every(([m,z])=>odd(a&m)===z)});if(!D[i].length)return null;if(before!==D[i].length)changed=true}if(!changed)return {D,B,normal};}
 }
 let W=c.T.map(t=>({...t,R:t.R.slice()})),seed=[],verified=0,exclusions=0,deadRoot=false,rank=0;
 let root=solve(W,seed,null);if(!root)throw Error("root unexpected");W=W.map((t,i)=>({...t,R:root.D[i]}));seed=root.B.filter(Boolean);
 for(const e of events){const {i,dead,live}=e;if(JSON.stringify([...dead,...live].sort((a,b)=>a-b))!==JSON.stringify(W[i].R))throw Error("guard cover mismatch");for(const a of dead){if(solve(W,seed,[i,a]))throw Error("unverified exclusion "+i+" "+a);exclusions++}if(!live.length){deadRoot=true;break}const common=(e.common||[]).map(encode);for(const a of live){const s=solve(W,seed,[i,a]);if(!s)throw Error("live replay disagreement");for(const w of common){if(s.normal(w)!==0n)throw Error("unproved consensus");verified++}}
 W[i]={...W[i],R:live};root=solve(W,[...seed,...common],null);if(!root){deadRoot=true;break}W=W.map((t,i)=>({...t,R:root.D[i]}));seed=root.B.filter(Boolean);rank=seed.length;if(rank!==e.rankAfter)throw Error("rank mismatch "+rank+" "+e.rankAfter)
 }
 return {decision:deadRoot?"UNSAT":"UNKNOWN",verifiedConsensusMemberships:verified,verifiedRowExclusions:exclusions,rank,cost};
}
const inputs=JSON.parse(fs.readFileSync(process.argv[3],'utf8')).instances;for(const r of JSON.parse(fs.readFileSync(process.argv[4],'utf8'))){const x=inputs.find(x=>x.id===r.id),g=compiler({nvars:x.nvars,dimacs:x.dimacs});console.log(JSON.stringify({id:r.id,adapter:checkAdapter(g.network,r.chart),replay:replay(r.chart,r.modes.consensus.events)}))}
