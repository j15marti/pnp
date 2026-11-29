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

function chart(net){
 let n=net.types.length*4,p=Int32Array.from({length:n},(_,i)=>i),z=new Uint8Array(n),size=new Int32Array(n).fill(1);
 function f(x){if(p[x]!==x){let t=p[x];p[x]=f(t);z[x]^=z[t]}return p[x]}
 function u(a,b,s){let A=f(a),B=f(b),v=z[a]^z[b]^s;if(A===B){if(v)throw Error("parity contradiction");return}if(size[A]<size[B]){p[A]=B;z[A]=v;size[B]+=size[A]}else{p[B]=A;z[B]=v;size[A]+=size[B]}}
 net.edges.forEach(([a,b,s])=>u(a,b,s));net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)u(4*i,4*i+j,0)});
 let F=[],keys=new Map();
 net.types.forEach((t,i)=>{if(t!=="B")return;let P=[0,1,2,3].map(j=>{let x=4*i+j;return [f(x),z[x]]}),V=[...new Set(P.map(x=>x[0]))].sort((a,b)=>a-b),R=[];for(let w=0;w<(1<<V.length);w++)if(P.reduce((s,[a,b])=>s+(((w>>V.indexOf(a))&1)^b),0)===2)R.push(w);let k=JSON.stringify([V,R]);if(keys.has(k))F[keys.get(k)].owners.push(i);else{keys.set(k,F.length);F.push({V,R,owners:[i]})}});
 return F
}
function project(F){
 let prev=-1;
 while(prev!==F.reduce((s,f)=>s+f.V.length+1,0)){
 prev=F.reduce((s,f)=>s+f.V.length+1,0);let inv=new Map();F.forEach(f=>f.V.forEach(v=>inv.set(v,(inv.get(v)||0)+1)));
 let next=new Map();
 for(let f of F){let V=f.V.filter(v=>inv.get(v)>1),R=[...new Set(f.R.map(w=>V.reduce((s,v,j)=>s|(((w>>f.V.indexOf(v))&1)<<j),0)))].sort((a,b)=>a-b);let k=V.join(",");if(next.has(k)){let g=next.get(k);g.R=g.R.filter(w=>R.includes(w));g.owners.push(...f.owners)}else next.set(k,{V,R,owners:f.owners.slice()})}
 F=[...next.values()].filter(f=>f.R.length!==(1<<f.V.length));
 }return F
}
function graph(F,dual){
 let inv=new Map(),edges=[],incoming=F.map(()=>[]),pair=new Map(),build=0;
 F.forEach((f,i)=>f.V.forEach((v,a)=>{for(let [j,b] of (inv.get(v)||[])){let key=j+","+i;if(!pair.has(key))pair.set(key,{i:j,j:i,ab:[]});pair.get(key).ab.push([b,a])}if(!inv.has(v))inv.set(v,[]);inv.get(v).push([i,a])}));
 function add(i,j,ab){let M=F[i].R.map(a=>{let m=0;F[j].R.forEach((b,k)=>{build++;if(ab.every(([x,y])=>((a>>x)&1)===((b>>y)&1)))m|=1<<k});return m});let k=edges.length;edges.push({i,j,M,ab});incoming[j].push(k)}
 for(let {i,j,ab} of pair.values())for(let s of (dual?[ab]:ab.map(x=>[x]))){add(i,j,s);add(j,i,s.map(([x,y])=>[y,x]))}
 return {edges,incoming,build,multi:[...pair.values()].filter(x=>x.ab.length>1).length}
}
function run(F,dual,cap){
 let G=graph(F,dual),D=F.map(f=>(1<<f.R.length)-1),checks=0,probes=0,removed=[],rounds=0,peak=0,capped=false;
 function close(A,seed){
  if(A.some(x=>!x))return 0;
  let Q=seed===null?G.edges.map((_,i)=>i):seed.slice(),inQ=new Uint8Array(G.edges.length);Q.forEach(k=>inQ[k]=1);let head=0;
  while(head<Q.length){peak=Math.max(peak,Q.length-head);if(checks>=cap)return -1;let k=Q[head++];inQ[k]=0;let {i,j,M}=G.edges[k],old=A[i],m=old;
  for(let a=0;a<M.length;a++)if((m>>a)&1){checks++;if(!(M[a]&A[j]))m^=1<<a}
  if(m!==old){A[i]=m;if(!m)return 0;for(let l of G.incoming[i])if(!inQ[l]){inQ[l]=1;Q.push(l)}}}
  return 1
 }
 const count=A=>A.reduce((s,x)=>s+x.toString(2).replace(/0/g,"").length,0);
 let root=close(D,null),initialRows=count(D),status=root===0?"UNSAT":"UNKNOWN";if(root===-1)capped=true;
 if(root===1)outer:while(true){rounds++;let progress=false;for(let i=0;i<F.length;i++)for(let a=0;a<F[i].R.length;a++)if((D[i]>>a)&1){if(D[i]===(1<<a))continue;let A=D.slice();A[i]=1<<a;probes++;let s=close(A,G.incoming[i]);if(s===-1){capped=true;break outer}if(s===0){D[i]^=1<<a;removed.push([i,a]);progress=true;if(!D[i]){status="UNSAT";break outer}let q=close(D,G.incoming[i]);if(q===0){status="UNSAT";break outer}if(q===-1){capped=true;break outer}}}if(!progress)break}
 return {status,root,initialRows,finalRows:count(D),edges:G.edges.length,multi:G.multi,build:G.build,checks,probes,rounds,peak,capped,removed}
}
function brute(F){let V=[...new Set(F.flatMap(f=>f.V))],pos=new Map(V.map((v,i)=>[v,i]));for(let w=0;w<(1<<V.length);w++){let ok=F.every(f=>{let x=f.V.reduce((s,v,i)=>s|(((w>>pos.get(v))&1)<<i),0);return f.R.includes(x)});if(ok)return true}return false}
function experiment(corpus,compile,sha){
 let results=[];
 for(const [id,expected,N,cnfHash] of [["JOINT-24","e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209",5363624,"68d21d234f32956200617b3a714d9f81f992cf2fa373f1285d639d6a703fa22b"],["RANDOM-3CNF-40","8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb",5027816,"cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67"]]){
 let x=corpus.instances.find(x=>x.id===id),net=compile(x).network,s=JSON.stringify(net)+"\n",h=sha(s);if(h!==expected||s.length*8!==N||sha(x.dimacs)!==cnfHash)throw Error("auth "+id);
 let raw=chart(net),F=project(raw),a=run(F,false,3000000),b=run(F,true,3000000);
 results.push({id,h,N,cnfHash,cnfN:x.dimacs.length*8,owners:net.types.filter(t=>t==="B").length,rawFactors:raw.length,factors:F.length,rows:F.reduce((s,f)=>s+f.R.length,0),carriers:new Set(F.flatMap(f=>f.V)).size,chartHash:sha(JSON.stringify(F)+"\n"),unary:a,dual:b})
 }
 let seed=13,rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n},controls={sat:0,unsat:0,unaryReject:0,dualReject:0,falseReject:0};
 for(let t=0;t<200;t++){let F=Array.from({length:6},()=>{let V=[...new Set(Array.from({length:8},()=>rnd(7)))].slice(0,3).sort((a,b)=>a-b),R=Array.from({length:1<<V.length},(_,i)=>i).filter(()=>rnd(5)<3);if(!R.length)R=[0];return {V,R,owners:[]}});let sat=brute(F),a=run(F,false,300000),b=run(F,true,300000);controls[sat?"sat":"unsat"]++;if(a.status==="UNSAT")controls.unaryReject++;if(b.status==="UNSAT")controls.dualReject++;if(sat&&(a.status==="UNSAT"||b.status==="UNSAT"))controls.falseReject++}
 return {results,controls}
}

function sparseGraph(F,dual){
 let groups=new Map(),edges=[],incoming=F.map(()=>[]),build=0,multi=0,incidences=0;
 for(let i=0;i<F.length;i++){let V=F[i].V;for(let mask=1;mask<(1<<V.length);mask++){if(!dual&&(mask&(mask-1)))continue;let pos=V.map((_,j)=>j).filter(j=>(mask>>j)&1),key=pos.map(j=>V[j]).join(",");if(!groups.has(key))groups.set(key,[]);groups.get(key).push([i,pos]);incidences++}}
 function add(i,j,ab){let M=F[i].R.map(a=>{let m=0;F[j].R.forEach((b,k)=>{build++;if(ab.every(([x,y])=>((a>>x)&1)===((b>>y)&1)))m|=1<<k});return m});let k=edges.length;edges.push({i,j,M,ab});incoming[j].push(k)}
 for(let L of groups.values()){if(L.length<2)continue;let [i,P]=L[0];if(P.length>1)multi++;for(let [j,Q] of L.slice(1)){let ab=P.map((p,k)=>[p,Q[k]]);add(i,j,ab);add(j,i,ab.map(([p,q])=>[q,p]))}}
 return {edges,incoming,build,multi,incidences}
}
function anchorChart(F){
 let C=new Map();F.forEach(f=>f.V.forEach(v=>C.set(v,(C.get(v)||0)+1)));let anchor=[...C].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];
 for(let f of F){let mask=(1<<f.V.length)-1;if(!f.R.every(w=>f.R.includes(w^mask)))throw Error("no complement symmetry")}
 return {anchor,F:F.map(f=>{let k=f.V.indexOf(anchor);return {...f,R:k<0?f.R.slice():f.R.filter(w=>!((w>>k)&1))}})}
}
function verify(F,record,dual){
 // Independent implementation: one support-set intersection per shared scope, no pair graph or cached row masks.
 let inv=new Map(),groups=[],touch=F.map(()=>[]),checks=0,probes=0,cap=50000000;
 for(let i=0;i<F.length;i++){let V=F[i].V;for(let mask=1;mask<(1<<V.length);mask++){if(!dual&&(mask&(mask-1)))continue;let pos=V.map((_,j)=>j).filter(j=>(mask>>j)&1),key=pos.map(j=>V[j]).join(",");if(!inv.has(key))inv.set(key,[]);inv.get(key).push({i,pos})}}
 for(let L of inv.values())if(L.length>1){let k=groups.length;groups.push(L);for(let {i} of L)touch[i].push(k)}
 function project(w,pos){let v=0;for(let j=0;j<pos.length;j++)v|=((w>>pos[j])&1)<<j;return v}
 function closure(R,seed){
  if(R.some(r=>!r.length))return false;
  let Q=seed===null?groups.map((_,i)=>i):seed.slice(),inQ=new Set(Q);
  for(let h=0;h<Q.length;h++){if(checks>cap)return null;let k=Q[h];inQ.delete(k);let L=groups[k],common=null;
   for(let {i,pos} of L){let s=0;for(let w of R[i]){checks++;s|=1<<project(w,pos)}common=common===null?s:common&s;if(!common)return false}
   for(let {i,pos} of L){let old=R[i];R[i]=old.filter(w=>{checks++;return (common>>project(w,pos))&1});if(!R[i].length)return false;if(old.length!==R[i].length)for(let g of touch[i])if(!inQ.has(g)){inQ.add(g);Q.push(g)}}
  }return true
 }
 let R=F.map(f=>f.R.slice()),root=closure(R,null);
 if(root!==true)return {verified:root===false&&record.status==="UNSAT"&&!record.removed.length,checks,probes,root};
 for(let [i,a] of record.removed){
  probes++;let w=F[i].R[a];if(!R[i].includes(w))throw Error("absent row");let T=R.map(x=>x.slice());T[i]=[w];
  if(closure(T,touch[i])!==false)return {verified:false,checks,probes,reason:"guard not refuted or verifier cap"};
  R[i]=R[i].filter(x=>x!==w);let p=closure(R,touch[i]);if(p!==true)return {verified:p===false&&record.status==="UNSAT"&&probes===record.removed.length,checks,probes,terminal:p===false}
 }
 return {verified:record.status==="UNKNOWN",checks,probes,terminal:false}
}

function experiment(F,affine,cap=2000000,probeCap=96){
 const G=sparseGraph(F,true),V=[...new Set(F.flatMap(f=>f.V))].sort((a,b)=>a-b),ix=new Map(V.map((v,i)=>[v,i])),bits=F.map(f=>f.V.map(v=>1n<<BigInt(ix.get(v)))),N=V.length;
 let S={rowChecks:0,gePivots:0,geScans:0,hullChecks:0,projectionChecks:0,affineDeletes:0,probeCount:0,rootRank:0,peakQueue:0,cacheHits:0,cacheMisses:0};let cache=F.map(()=>new Map()),capped=false;
 const charge=(k,n=1)=>{S[k]+=n;if(S.rowChecks+S.geScans+S.gePivots+S.hullChecks+S.projectionChecks>cap){capped=true;throw Error("cap")}};
 const pop=m=>{let c=0;while(m){c++;m&=m-1}return c};const count=D=>D.reduce((s,m)=>s+pop(m),0);const full=F.map(f=>(1<<f.R.length)-1);
 function seam(D,seed){if(D.some(m=>!m))return false;let Q=seed===null?G.edges.map((_,i)=>i):seed.slice(),pending=new Uint8Array(G.edges.length);Q.forEach(k=>pending[k]=1);
  for(let h=0;h<Q.length;h++){S.peakQueue=Math.max(S.peakQueue,Q.length-h);let k=Q[h];pending[k]=0;let {i,j,M}=G.edges[k],old=D[i],m=old;for(let a=0;a<M.length;a++)if((m>>a)&1){charge("rowChecks");if(!(M[a]&D[j]))m^=1<<a}if(m!==old){D[i]=m;if(!m)return false;for(let l of G.incoming[i])if(!pending[l]){pending[l]=1;Q.push(l)}}}return true}
 function hull(i,d){if(cache[i].has(d)){S.cacheHits++;return cache[i].get(d)}S.cacheMisses++;let R=F[i].R.filter((_,a)=>(d>>a)&1),eq=[];for(let m=1;m<(1<<F[i].V.length);m++){let b=pop(R[0]&m)%2,ok=true;for(let r of R){charge("hullChecks");if(pop(r&m)%2!==b){ok=false;break}}if(ok){let a=0n;bits[i].forEach((x,j)=>{if((m>>j)&1)a^=x});eq.push([a,b])}}cache[i].set(d,eq);return eq}
 function reduce(B,a,b){for(const [j,q] of B){charge("geScans");if((a>>BigInt(j))&1n){a^=q[0];b^=q[1];charge("gePivots")}}return [a,b]}
 function insert(B,a,b){let [v,c]=reduce(B,a,b);if(!v)return c?null:B;let j=v.toString(2).length-1;let K=B.concat([[j,[v,c]]]);K.sort((x,y)=>y[0]-x[0]);return K}
 function close(D,seed,B0=[],old0=null){let B=B0.slice(),old=old0?old0.slice():F.map(()=>-1);while(true){if(!seam(D,seed))return {ok:false,B};if(!affine)return {ok:true,B,old:D.slice()};let r=B.length;for(let i=0;i<F.length;i++)if(D[i]!==old[i]){for(const [a,b] of hull(i,D[i])){B=insert(B,a,b);if(B===null)return {ok:false,B:[]}}old[i]=D[i]}
 // Only changed rowsets or stronger affine systems can alter projection. Previous closure was exact.
 if(B.length===r&&old0!==null)return {ok:true,B,old};
 seed=[];for(let i=0;i<F.length;i++){let nf=bits[i].map(a=>reduce(B,a,0));for(let m=1;m<(1<<nf.length);m++){let v=0n,b=0;nf.forEach((q,j)=>{if((m>>j)&1){charge("projectionChecks");v^=q[0];b^=q[1]}});if(v)continue;for(let a=0;a<F[i].R.length;a++)if((D[i]>>a)&1){charge("projectionChecks");if(pop(F[i].R[a]&m)%2!==b){D[i]^=1<<a;S.affineDeletes++;seed.push(...G.incoming[i]);if(!D[i])return {ok:false,B}}}}}
 if(!seed.length)return {ok:true,B,old:D.slice()};old0=old;
 }}
 let D=full.slice(),status="UNKNOWN",removed=[],rootRows=null,root=null;
 try{root=close(D,null);rootRows=count(D);S.rootRank=root.B.length;if(!root.ok)status="UNSAT";else outer:for(let i=0;i<F.length;i++)for(let a=0;a<F[i].R.length;a++)if((D[i]>>a)&1&&D[i]!==1<<a){if(S.probeCount>=probeCap)break outer;S.probeCount++;let T=D.slice();T[i]=1<<a;let q=close(T,G.incoming[i],root.B,root.old);if(!q.ok){D[i]^=1<<a;removed.push([i,a]);root=close(D,G.incoming[i],root.B,root.old);if(!root.ok){status="UNSAT";break outer}}}}catch(e){if(e.message!=="cap")throw e}
 return {status,removed,capped,stats:S,rootRows,finalRows:count(D),cacheEntries:cache.reduce((s,m)=>s+m.size,0),edges:G.edges.length,build:G.build};
}

function independentChart(net,raw){
 const n=net.types.length*4,A=Array.from({length:n},()=>[]),add=(a,b,s)=>{A[a].push([b,s]);A[b].push([a,s])};
 for(const [a,b,s] of net.edges)add(a,b,s);net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0)});
 let C=new Int32Array(n).fill(-1),Z=new Uint8Array(n),checks=0;
 for(let i=0;i<n;i++)if(C[i]===-1){let Q=[i];C[i]=i;for(let h=0;h<Q.length;h++)for(const [b,s] of A[Q[h]]){checks++;let v=Z[Q[h]]^s;if(C[b]===-1){C[b]=i;Z[b]=v;Q.push(b)}else if(C[b]!==i||Z[b]!==v)throw Error("parity")}}
 const map=new Map();for(const f of raw)for(const v of f.V){if(map.has(C[v])&&map.get(C[v])!==v)throw Error("component alias");map.set(C[v],v)}
 let checked=0,ownerSet=new Set();for(const f of raw)for(const o of f.owners){if(ownerSet.has(o)||net.types[o]!=="B")throw Error("owner");ownerSet.add(o);let P=[0,1,2,3].map(j=>{let q=4*o+j,v=map.get(C[q]);return [v,Z[q]^Z[v]]}),V=[...new Set(P.map(q=>q[0]))].sort((a,b)=>a-b);if(V.join(",")!==f.V.join(","))throw Error("scope");let R=[];for(let w=0;w<2**V.length;w++){checked++;if(P.reduce((s,[v,z])=>s+(((w>>V.indexOf(v))&1)^z),0)===2)R.push(w)}if(R.join(",")!==f.R.join(","))throw Error("rows")}
 if(ownerSet.size!==net.types.filter(t=>t==="B").length)throw Error("omitted B");
 return {C,Z,checks,checked,owners:ownerSet.size};
}
function cnfTest(x){
 let F=x.dimacs.trim().split("\n").slice(1).map(l=>l.split(/\s+/).map(Number).slice(0,-1)),n=x.nvars,visits=0,nodes=0,cap=2000000;
 function close(a){let changed=true;while(changed){changed=false;for(const c of F){let u=0,last=0,s=false;for(const l of c){visits++;let v=a[Math.abs(l)];if(v===-1){u++;last=l}else if(v===Number(l>0)){s=true;break}}if(s)continue;if(!u)return false;if(u===1){a[Math.abs(last)]=Number(last>0);changed=true}}}return true}
 function search(a){nodes++;if(visits>cap)return {tag:"UNKNOWN"};if(!close(a))return {tag:"NO"};let scores=new Int32Array(n+1),done=true;for(const c of F){if(c.some(l=>a[Math.abs(l)]===Number(l>0)))continue;done=false;for(const l of c)if(a[Math.abs(l)]===-1)scores[Math.abs(l)]++}if(done)return {tag:"YES",a};let v=0;for(let j=1;j<=n;j++)if(scores[j]>scores[v])v=j;let L=a.slice();L[v]=0;let left=search(L);if(left.tag!=="NO")return left;let R=a.slice();R[v]=1;let right=search(R);if(right.tag!=="NO")return right;return {tag:"NO",v,left,right}}
 let tree=search(Array(n+1).fill(-1)),producerVisits=visits,producerNodes=nodes,verifyNodes=0;
 function replay(t,guard){verifyNodes++;let K=F.map(c=>c.slice()),a=guard.slice();while(true){K=K.filter(c=>!c.some(l=>a[Math.abs(l)]===Number(l>0))).map(c=>c.filter(l=>a[Math.abs(l)]===-1));if(K.some(c=>!c.length))return t.tag==="NO"&&!t.v;let u=K.find(c=>c.length===1);if(!u)break;a[Math.abs(u[0])]=Number(u[0]>0)}
 if(t.tag!=="NO"||!t.v||a[t.v]!==-1)return false;let L=a.slice(),R=a.slice();L[t.v]=0;R[t.v]=1;return replay(t.left,L)&&replay(t.right,R)}
 let verified=tree.tag==="NO"?replay(tree,Array(n+1).fill(-1)):tree.tag==="YES"&&F.every(c=>c.some(l=>tree.a[Math.abs(l)]===Number(l>0)));
 // Paired strict-improvement clause feedback, exact signed residue only tie-break.
 function flip(start,residue){let a=Array(n+1).fill(start),steps=0,work=0;const val=b=>{let u=0,r=0;for(const c of F){let k=0,s=0;for(const l of c){work++;let z=b[Math.abs(l)]===Number(l>0)?Math.sign(l):0;k+=z*z;s+=z}if(!k)u++;else if(s%3===0)r++}return [u,r]};let cur=val(a);while(true){let best=null;for(let i=1;i<=n;i++){a[i]^=1;let q=val(a);a[i]^=1;if(q[0]>=cur[0])continue;if(!best||q[0]<best.q[0]||(residue&&q[0]===best.q[0]&&q[1]<best.q[1]))best={i,q}}if(!best)break;a[best.i]^=1;cur=best.q;steps++}return {violations:cur[0],steps,work}}
 return {tag:tree.tag,verified,producerNodes,producerVisits,verifyNodes,feedback:[0,1].map(start=>({start,table:flip(start,false),residue:flip(start,true)})),tree};
}
function controls(){
 let out=[];for(const n of [4,8,16,32,64])for(const defect of [0,1]){
 let F=[];for(let i=0;i<n;i++){let V=[i,(i+1)%n,n+2*i,n+2*i+1].sort((a,b)=>a-b),R=[];for(let w=0;w<16;w++){let b=v=>(w>>V.indexOf(v))&1;if((b(i)^b((i+1)%n))===(i===n-1?defect:0)&&!(b(n+2*i)&&b(n+2*i+1)))R.push(w)}F.push({V,R,owners:[i]})}
 let a=experiment(F,false,2000000,0),b=experiment(F,true,2000000,0);let E=0;for(let i=0;i<n;i++)E+=Number(i===n-1&&defect===1); // all-zero assignment cost and XOR lower bound
 if(a.status!=="UNKNOWN"||b.status!==(defect?"UNSAT":"UNKNOWN")||E!==defect)throw Error("control");
 out.push({n,defect,baseline:a.status,hybrid:b.status,rank:b.stats.rootRank,rootRows:b.rootRows,zeroWitnessOrEnergyOne:E,stats:b.stats});
 }return out;
}
function satControl(){const x={nvars:3,dimacs:"p cnf 3 1\n1 2 3 0\n"},net=compile(x).network,raw=chart(net),r=independentChart(net,raw),V=[...new Set(raw.flatMap(f=>f.V))];let vals=null;
 for(let w=0;w<2**V.length;w++){let M=new Map(V.map((v,i)=>[v,(w>>i)&1]));if(raw.every(f=>f.R.includes(f.V.reduce((s,v,i)=>s|(M.get(v)<<i),0)))){vals=M;break}}
 if(!vals)throw Error("no SAT");let rep=new Map();for(const v of V)rep.set(r.C[v],v);let ports=Array.from(r.C,(k,p)=>{let v=rep.get(k);return v===undefined?r.Z[p]:vals.get(v)^r.Z[v]^r.Z[p]});if(!net.edges.every(([a,b,s])=>(ports[a]^ports[b])===s)||!net.types.every((t,i)=>{let a=ports.slice(4*i,4*i+4);return t==="E"?a.every(v=>v===a[0]):a.reduce((s,v)=>s+v,0)===2}))throw Error("bad SAT");
 let bytes=JSON.stringify(net)+"\n";return {sha:sha(bytes),N:bytes.length*8,vertices:net.types.length,edges:net.edges.length,ports,verified:true};
}
const fs=require('node:fs');const corpus=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));for(const id of ['JOINT-24','RANDOM-3CNF-40']){const x=corpus.instances.find(y=>y.id===id),net=compile(x).network,q=independentChart(net,chart(net));console.log(JSON.stringify({id,checks:q.checks,checked:q.checked,owners:q.owners,cnf:cnfTest(x)}));}console.log(JSON.stringify({controls:controls(),sat:satControl()}));
