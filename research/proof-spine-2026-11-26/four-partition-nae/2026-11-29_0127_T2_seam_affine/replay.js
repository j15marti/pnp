// node replay.js benchmarks.json instance-registry-v1.json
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
function experiment(G){
const T=G.types,E=G.edges,n=4*T.length, adj=Array.from({length:n},()=>[]); let costs={graphEdges:0,projectionChecks:0,probeRows:0,scanRows:0,affineChecks:0,joinRows:0,joinPairs:0,verifyPairs:0}; const link=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s]);costs.graphEdges++};for(const [a,b,s] of E)link(a,b,s);for(let i=0;i<T.length;i++)if(T[i]==="E")for(let j=1;j<4;j++)link(4*i,4*i+j,0);
const root=new Int32Array(n).fill(-1),off=new Uint8Array(n);let nr=0;
for(let p=0;p<n;p++)if(root[p]<0){let Q=[p];root[p]=p;nr++;for(let j=0;j<Q.length;j++)for(let [v,s] of adj[Q[j]]){let k=off[Q[j]]^s;if(root[v]<0){root[v]=p;off[v]=k;Q.push(v)}else if(root[v]!==p||off[v]!==k)throw Error("signed contradiction")}}
let F=[];const uniq=a=>[...new Set(a)].sort((a,b)=>a-b);
for(let i=0;i<T.length;i++)if(T[i]==="B"){let p=[0,1,2,3].map(j=>4*i+j),v=uniq(p.map(j=>root[j])),r=[];for(let w=0;w<2**v.length;w++){costs.projectionChecks++;if(p.reduce((s,j)=>s+(((w>>v.indexOf(root[j]))&1)^off[j]),0)===2)r.push(w)}F.push({v,r,owners:[i]})}
const initial=F.length;
function project(w,from,to){let z=0;for(let i=0;i<to.length;i++)z|=((w>>from.indexOf(to[i]))&1)<<i;return z}
const trace=[];
function normalize(){let changed=true;while(changed){changed=false;let map=new Map(),out=[];for(let f of F){let key=f.v.join(",");if(map.has(key)){let a=map.get(key);a.r=a.r.filter(w=>f.r.includes(w));a.owners.push(...f.owners);changed=true}else{map.set(key,f);out.push(f)}}F=out;let count=new Map();for(let f of F)for(let x of f.v)count.set(x,(count.get(x)||0)+1);
for(let f of F){let keep=f.v.filter(x=>count.get(x)>1);if(keep.length!==f.v.length){trace.push({owners:f.owners.slice(),scope:f.v.slice(),rows:f.r.slice(),keep});f.r=uniq(f.r.map(w=>project(w,f.v,keep)));f.v=keep;changed=true}}
F=F.filter(f=>f.r.length!==2**f.v.length);
}}
normalize();
const pre=F.map(f=>({v:f.v.slice(),r:f.r.slice(),owners:f.owners.slice()})), vars=uniq(F.flatMap(f=>f.v));let counts=new Map(vars.map(v=>[v,0]));for(let f of F)for(let v of f.v)counts.set(v,counts.get(v)+1);let anchor=vars.slice().sort((a,b)=>counts.get(b)-counts.get(a)||a-b)[0];
if(anchor===undefined)return {status:"SAT-trivial",initial,rootCount:nr,costs};
function gac(F,guard){const d=new Uint8Array(n).fill(3);for(let [v,b] of guard){if(!(d[v]&(1<<b)))return null;d[v]=1<<b}let change=true;while(change){change=false;for(let f of F){let supports=new Uint8Array(f.v.length),live=0;for(let w of f.r){costs.scanRows++;if(f.v.every((x,i)=>d[x]&(1<<((w>>i)&1)))){live++;for(let i=0;i<f.v.length;i++)supports[i]|=1<<((w>>i)&1)}}if(!live)return null;for(let i=0;i<f.v.length;i++){let x=f.v[i],z=d[x]&supports[i];if(!z)return null;if(d[x]!==z){d[x]=z;change=true}}}}return d}
function trim(F,d){for(let f of F)f.r=f.r.filter(w=>f.v.every((x,i)=>d[x]&(1<<((w>>i)&1))))}
function dot(a,b){let z=a&b,p=0;while(z){p^=1;z&=z-1}return p}
function affine(F){let basis=new Map(),rank=0;for(let f of F){if(!f.r.length)return {no:true,rank,reason:"empty"};for(let m=1;m<2**f.v.length;m++){costs.affineChecks+=f.r.length;let b=dot(m,f.r[0]);if(!f.r.every(w=>dot(m,w)===b))continue;let row=0n;for(let i=0;i<f.v.length;i++)if((m>>i)&1)row|=1n<<BigInt(f.v[i]);while(row){let p=row&(-row);if(!basis.has(p)){basis.set(p,[row,b]);rank++;break}let [a,c]=basis.get(p);row^=a;b^=c}if(!row&&b)return {no:true,rank,reason:"affine"}}}return {no:false,rank}}
function localBasis(rows,width){let B=Array(width).fill(0);const add=w=>{for(let i=width-1;i>=0&&w;i--)if(w&(1<<i)){if(B[i])w^=B[i];else{B[i]=w;return}}};if(rows.length)for(let w of rows)add(w^rows[0]);return {base:rows[0]??0,b:B.filter(Boolean)}}
function pairHull(a,b){let I=a.v.filter(v=>b.v.includes(v)),U=uniq([...a.v,...b.v]);if(!I.length||U.length>12)return null;let A=new Map(),B=new Map();for(let [f,M] of [[a,A],[b,B]])for(let w of f.r){costs.joinRows++;let k=project(w,f.v,I);if(!M.has(k))M.set(k,[]);M.get(k).push(w)}
const embed=(w,v)=>{let r=0;for(let i=0;i<v.length;i++)r|=((w>>i)&1)<<U.indexOf(v[i]);return r};
let gen=[],brute=[],pairs=0;
for(let [k,L] of A){let R=B.get(k);if(!R)continue;let X=L.map(w=>embed(w,a.v)),Y=R.map(w=>embed(w,b.v)),p=X[0]|Y[0];gen.push(p,...X.map(w=>w^X[0]^p),...Y.map(w=>w^Y[0]^p));pairs+=X.length*Y.length;
for(let x of X)for(let y of Y)brute.push(x|y)}
costs.joinPairs+=pairs;costs.verifyPairs+=brute.length;
if(!gen.length)return {v:U,r:[],owners:[...a.owners,...b.owners]};
let H=localBasis(gen,U.length),J=localBasis(brute,U.length);
for(let m=1;m<2**U.length;m++){const valid=H.b.every(w=>!dot(m,w)),valid2=J.b.every(w=>!dot(m,w));if(valid!==valid2||(valid&&dot(m,H.base)!==dot(m,J.base)))throw Error("pair hull mismatch")}
let r=[H.base];for(let w of H.b)r.push(...r.map(x=>x^w));return {v:U,r:uniq(r),owners:[...a.owners,...b.owners]}}
let d=gac(F,[[anchor,0]]);if(!d)return {status:"UNSAT-gac",initial,rootCount:nr,costs};trim(F,d);
const start=F.reduce((s,f)=>s+f.r.length,0), rounds=[];
let out="UNKNOWN",pairStats=null,proof=[];
for(let round=0;round<4;round++){
let base=affine(F);if(base.no){out="UNSAT-affine";break}
if(round===0||round===2){
let pairs=[];for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++)if(F[i].v.some(x=>x!==anchor&&F[j].v.includes(x))){let h=pairHull(F[i],F[j]);if(h)pairs.push(h)}let a=affine([...F,...pairs]);pairStats={round,pairs:pairs.length,baseRank:base.rank,jointRank:a.rank,no:a.no};if(a.no){out="UNSAT-pair-affine";break}}
let gone=[];for(let i=0;i<F.length;i++){let f=F[i];for(let w of f.r){costs.probeRows++;let guard=[[anchor,0],...f.v.map((v,j)=>[v,(w>>j)&1])];if(!gac(F,guard))gone.push([i,w]);if(costs.scanRows>25000000){out="UNKNOWN-cap";break}}if(out==="UNKNOWN-cap")break}
if(out==="UNKNOWN-cap")break;proof.push(gone);for(let [i,w] of gone)F[i].r=F[i].r.filter(x=>x!==w);rounds.push({round,removed:gone.length,rows:F.reduce((s,f)=>s+f.r.length,0),affineRank:base.rank});if(F.some(f=>!f.r.length)){out="UNSAT-row";break}if(!gone.length)break;d=gac(F,[[anchor,0]]);if(!d){out="UNSAT-reclose";break}trim(F,d)
}
return {status:out,initial,rootCount:nr,anchor,projected:pre.length,variables:vars.length,start,rounds,pairStats,costs,proof,pre,projectionTrace:trace}
}
const c=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),r=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));for(const id of ['JOINT-24','RANDOM-3CNF-40']){let x=c.instances.find(z=>z.id===id),reg=r.instances.find(z=>z.alias==='EB-'+id),g=compile(x),s=JSON.stringify(g.network)+'\n';if(sha(s)!==reg.sha256||s.length*8!==reg.N_bits||sha(x.dimacs)!==reg.source_cnf.sha256)throw Error('hash');console.log(JSON.stringify({id,...experiment(g.network)}))}
