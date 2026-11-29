// node independent.js benchmarks.json results.json
const fs=require('node:fs');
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
function sha(s){
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19], n=s.length, M=new Uint8Array(Math.ceil((n+9)/64)*64);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("nonascii");M[i]=s.charCodeAt(i)}M[n]=128;let v=new DataView(M.buffer);v.setUint32(M.length-8,Math.floor(n*8/2**32));v.setUint32(M.length-4,n*8>>>0);const R=(x,n)=>(x>>>n)|(x<<(32-n));let W=new Uint32Array(64);
for(let p=0;p<M.length;p+=64){for(let i=0;i<16;i++)W[i]=v.getUint32(p+4*i);for(let i=16;i<64;i++){let a=W[i-15],b=W[i-2];W[i]=(W[i-16]+(R(a,7)^R(a,18)^(a>>>3))+W[i-7]+(R(b,17)^R(b,19)^(b>>>10)))>>>0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[i]+W[i])>>>0,u=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))>>>0;[a,b,c,d,e,f,g,h]=[(t+u)>>>0,a,b,c,(d+t)>>>0,e,f,g]}H=H.map((x,i)=>(x+[a,b,c,d,e,f,g,h][i])>>>0)}return H.map(x=>x.toString(16).padStart(8,"0")).join("")}
function verify(G,record,control=false){
let P=G.types.length*4,p=Int32Array.from({length:P},(_,i)=>i),sign=new Uint8Array(P),events=0;
function find(a){let b=a,t=0;while(p[b]!==b){t^=sign[b];b=p[b];events++}return [b,t]}
function merge(a,b,t){let [r,x]=find(a),[s,y]=find(b);if(r===s){if((x^y)!==t)throw Error("conflict");return}if(r<s){p[s]=r;sign[s]=x^y^t}else{p[r]=s;sign[r]=x^y^t}}
for(let i=0;i<G.types.length;i++)if(G.types[i]==="E")for(let j=1;j<4;j++)merge(4*i,4*i+j,0);for(let [a,b,t] of G.edges)merge(a,b,t);
const maps=Array.from({length:P},(_,i)=>find(i)),initial=[];let checks=0;
for(let i=0;i<G.types.length;i++)if(G.types[i]==="B"){
let m=maps.slice(4*i,4*i+4),v=[...new Set(m.map(x=>x[0]))].sort((a,b)=>a-b),r=[];
for(let j=0;j<16;j++){if([0,1,2,3].reduce((s,k)=>s+((j>>k)&1),0)!==2)continue;let a=new Map(),ok=true;for(let k=0;k<4;k++){let [x,t]=m[k],b=((j>>k)&1)^t;if(a.has(x)&&a.get(x)!==b)ok=false;a.set(x,b)}if(ok)r.push(v.reduce((s,x,k)=>s+(a.get(x)<<k),0));checks++}initial.push({v,r:[...new Set(r)].sort((a,b)=>a-b),owners:[i]})}
if(control){let roots=[...new Set(maps.map(x=>x[0]))],attempt=0;for(let w=0;w<2**roots.length;w++){attempt++;let bits=maps.map(([v,t])=>((w>>roots.indexOf(v))&1)^t);if(initial.every(f=>f.owners.every(i=>bits.slice(4*i,4*i+4).reduce((a,b)=>a+b,0)===2))&&G.edges.every(([a,b,s])=>(bits[a]^bits[b])===s)&&G.types.every((t,i)=>t!=="E"||bits.slice(4*i,4*i+4).every(x=>x===bits[4*i])))return {status:"SAT",attempt,ports:P,witness:bits.join(""),events,checks};}throw Error("missing control witness")}
let F=initial;
function proj(w,v,u){return u.reduce((z,x,j)=>z+(((w>>v.indexOf(x))&1)<<j),0)}
while(true){let old=JSON.stringify(F),next=[];for(let f of F){let g=next.find(g=>g.v.join(",")===f.v.join(","));if(g){g.r=g.r.filter(x=>f.r.includes(x));g.owners.push(...f.owners)}else next.push({v:f.v.slice(),r:f.r.slice(),owners:f.owners.slice()})}
let ct={};for(let f of next)for(let v of f.v)ct[v]=(ct[v]||0)+1;
F=next.map(f=>{let v=f.v.filter(x=>ct[x]>1);return {v,r:[...new Set(f.r.map(w=>proj(w,f.v,v)))].sort((a,b)=>a-b),owners:f.owners}}).filter(f=>f.r.length!==2**f.v.length);
if(old===JSON.stringify(F))break}
if(JSON.stringify(F)!==JSON.stringify(record.pre))throw Error("independent projection mismatch");
let rowChecks=0,probeCount=0;
function closure(F,guards){let A=new Map();for(let [x,b] of guards){if(A.has(x)&&A.get(x)!==b)return null;A.set(x,b)}
let R=F.map(f=>f.r.slice());let changed=true;while(changed){changed=false;for(let i=0;i<F.length;i++){let v=F[i].v,r=[];for(let w of R[i]){rowChecks++;if(v.every((x,k)=>!A.has(x)||A.get(x)===((w>>k)&1)))r.push(w)}if(!r.length)return null;R[i]=r;for(let k=0;k<v.length;k++){let b=(r[0]>>k)&1;if(r.every(w=>((w>>k)&1)===b)){if(A.has(v[k])&&A.get(v[k])!==b)return null;if(!A.has(v[k])){A.set(v[k],b);changed=true}}}}}
return R}
let guard=[[record.anchor,0]],R=closure(F,guard);if(!R)throw Error("unexpected early contradiction");F=F.map((f,i)=>({...f,r:R[i]}));let epochs=[];
for(let gone of record.proof){for(let [i,w] of gone){probeCount++;let f=F[i];if(!f.r.includes(w))throw Error("absent tuple");if(closure(F,[...guard,...f.v.map((v,j)=>[v,(w>>j)&1])])!==null)throw Error("invalid refutation")}for(let [i,w] of gone)F[i].r=F[i].r.filter(z=>z!==w);R=closure(F,guard);epochs.push({excluded:gone.length,contradiction:R===null});if(R===null)break;F=F.map((f,i)=>({...f,r:R[i]}))}
if(R!==null)throw Error("missing final contradiction");
return {status:"UNSAT",events,checks,rowChecks,probeCount,epochs,ownerCount:initial.length,chartMatch:true}
}
function cnfSolve(dimacs){let lines=dimacs.trim().split("\n"),n=+lines.shift().split(" ")[2],F=lines.map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),nodes=0,checks=0;
function solve(a){nodes++;let changed=true;while(changed){changed=false;for(let C of F){checks+=C.length;if(C.some(l=>a[Math.abs(l)]===(l>0?1:-1)))continue;let R=C.filter(l=>a[Math.abs(l)]===0);if(!R.length)return null;if(R.length===1){a[Math.abs(R[0])]=R[0]>0?1:-1;changed=true}}}
if(F.every(C=>C.some(l=>a[Math.abs(l)]===(l>0?1:-1))))return a;let x=a.findIndex((v,i)=>i&&v===0);if(x<0)return null;for(let b of [1,-1]){let z=a.slice();z[x]=b;let w=solve(z);if(w)return w}return null}
let w=solve(Array(n+1).fill(0));return {status:w?"SAT":"UNSAT",nodes,checks}}
const c=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),d=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));for(let r of d.results){let x=c.instances.find(x=>x.id===r.id),G=compile(x).network;if(sha(JSON.stringify(G)+'\n')!==r.sha||sha(x.dimacs)!==r.cnfSha)throw Error('hash');console.log(JSON.stringify({id:r.id,...verify(G,r),cnf:cnfSolve(x.dimacs)}))}console.log(JSON.stringify(verify(compile({nvars:3,dimacs:'p cnf 3 2\n1 2 3 0\n-1 2 -3 0\n'}).network,null,true)));