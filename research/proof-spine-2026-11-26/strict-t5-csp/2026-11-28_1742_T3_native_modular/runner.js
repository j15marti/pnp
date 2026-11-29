// node runner.js registry.json compile.js benchmarks.json cnf-portfolio-certificate.json
const fs=require('node:fs');
function sha(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19], b=new Uint8Array(Math.ceil((s.length+9)/64)*64);for(let i=0;i<s.length;i++){if(s.charCodeAt(i)>127)throw Error("nonascii");b[i]=s.charCodeAt(i)}b[s.length]=128;let len=s.length*8;for(let i=0;i<8;i++){b[b.length-1-i]=len%256;len=Math.floor(len/256)}const w=new Uint32Array(64),rr=(a,n)=>(a>>>n)|(a<<(32-n));
 for(let o=0;o<b.length;o+=64){for(let i=0;i<16;i++)w[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i-7]+(rr(y,17)^rr(y,19)^(y>>>10)))>>>0}let [a,c,d,e,f,g,h,j]=H;for(let i=0;i<64;i++){let t=(j+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[i]+w[i])>>>0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))>>>0;j=h;h=g;g=f;f=(e+t)>>>0;e=d;d=c;c=a;a=(t+u)>>>0}let z=[a,c,d,e,f,g,h,j];for(let i=0;i<8;i++)H[i]=(H[i]+z[i])>>>0}
 return H.map(x=>x.toString(16).padStart(8,"0")).join("");
}
function work(reg,co,corp,bundle){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 assert(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha");
 // Execute only the inspected, pinned compiler function, not its CLI.
 const compile=Function(co.slice(co.indexOf("function compile("),co.indexOf("function auditLocal("))+";return compile")();
 const R=JSON.parse(reg).instances,C=JSON.parse(corp).instances, B=JSON.parse(bundle).entries;
 const results=[];
 function normalize(G){
  const {types,edges}=G;let n=types.length*4,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),joins=0;
  function find(a){let v=a,t=0;while(p[v]!==v){t^=s[v];v=p[v]}return [v,t]}
  function join(a,b,t){let [u,x]=find(a),[v,y]=find(b);joins++;if(u===v){assert((x^y)===t,"inconsistent signed wires");return}if(u>v){[u,v]=[v,u];[x,y]=[y,x]}p[v]=u;s[v]=x^y^t}
  const deg=new Uint8Array(n),seen=new Set();for(let [a,b,t] of edges){assert(a>=0&&a<n&&b>=0&&b<n&&[0,1].includes(t),"edge");let u=a>>2,v=b>>2,k=[Math.min(u,v),Math.max(u,v)].join(":");assert(u!==v&&!seen.has(k)&&!deg[a]&&!deg[b],"graph");seen.add(k);deg[a]++;deg[b]++;join(a,b,t)}
  assert(deg.every(x=>x===1),"ports");for(let v=0;v<types.length;v++){assert(["E","B"].includes(types[v]),"vertex");if(types[v]==="E")for(let j=1;j<4;j++)join(4*v,4*v+j,0)}
  const map=Array.from({length:n},(_,i)=>find(i)),raw=[];
  for(let v=0;v<types.length;v++)if(types[v]==="B")raw.push({id:v,terms:map.slice(4*v,4*v+4)});
  return {map,raw,joins,roots:new Set(map.map(x=>x[0])).size};
 }
 function project(norm){
  const key=(vs,rows)=>vs.join(",")+":"+rows.join(",");
  const bit=(a,i)=>(a>>>i)&1, union=a=>[...new Set(a)].sort((a,b)=>a-b);
  function word(vs,U,w){return vs.reduce((a,v,i)=>a|(bit(w,U.indexOf(v))<<i),0)}
  let F=[],seen=new Map(),trail=[],events=0,scans=0,check=0,peak=0, maxScope=0;
  for(const b of norm.raw){let vs=union(b.terms.map(x=>x[0])),rows=[];for(let w=0;w<2**vs.length;w++){events++;if(b.terms.reduce((a,[v,s])=>a+(bit(w,vs.indexOf(v))^s),0)===2)rows.push(w)}let k=key(vs,rows);if(!seen.has(k)){let o={vs,rows,ids:[b.id]};seen.set(k,o);F.push(o)}else seen.get(k).ids.push(b.id)}
  const start=F.length;
  while(true){let I=new Map();for(let j=0;j<F.length;j++)for(let v of F[j].vs){scans++;if(!I.has(v))I.set(v,[]);I.get(v).push(j)}let best=null;
   for(let [v,js] of I){if(js.length>2)continue;let U=union(js.flatMap(j=>F[j].vs)),V=U.filter(x=>x!==v);if(U.length>10)continue;if(!best||U.length<best.U.length||(U.length===best.U.length&&v<best.v))best={v,js,U,V}}
   if(!best)break;let {v,js,U,V}=best,parents=js.map(j=>F[j]),rows=[],lift={};maxScope=Math.max(maxScope,U.length);
   for(let w=0;w<2**V.length;w++){for(let z=0;z<2;z++){let W=U.reduce((a,u,i)=>a|((u===v?z:bit(w,V.indexOf(u)))<<i),0);events++;if(parents.every(f=>f.rows.includes(word(f.vs,U,W)))){rows.push(w);lift[w]=z;break}}}
   // independent full join, projection and witness validation
   let actual=new Set();for(let W=0;W<2**U.length;W++){check++;if(parents.every(f=>{let x=f.vs.reduce((a,u,i)=>a+2**i*Math.floor(W/2**U.indexOf(u))% (2**(i+1)),0);return f.rows.includes(x)}))actual.add(word(V,U,W))}
   assert(JSON.stringify([...actual].sort((a,b)=>a-b))===JSON.stringify(rows),"projection replay");
   trail.push({v,V,parents:parents.map(f=>({vs:f.vs,rows:f.rows,ids:f.ids})),rows,lift});F=F.filter((_,j)=>!js.includes(j));if(rows.length!==2**V.length)F.push({vs:V,rows,ids:parents.flatMap(f=>f.ids)});peak=Math.max(peak,F.reduce((a,f)=>a+f.rows.length,0));
   if(!rows.length)break;
  }
  const vs=union(F.flatMap(f=>f.vs)), gauge=vs.length?vs.slice().sort((a,b)=>F.filter(f=>f.vs.includes(b)).length-F.filter(f=>f.vs.includes(a)).length||a-b)[0]:null;
  const cnf=[];for(let f of F)for(let w=0;w<2**f.vs.length;w++)if(!f.rows.includes(w))cnf.push(f.vs.map((v,i)=>bit(w,i)?-(v+1):v+1));
  return {F,vs,gauge,cnf,trail,events,scans,check,start,peak,maxScope};
 }
 function solve(F,guard,cap=3000000){
  let work=0,nodes=0;const variables=[...new Set(F.flat().map(Math.abs))];
  function unit(A){let changed=true;while(changed){changed=false;for(let C of F){let u=0,k=0,hit=false;for(let l of C){if(++work>cap)throw Error("cap");let v=A.get(Math.abs(l));if(v===undefined){u=l;k++}else if(v===Number(l>0)){hit=true;break}}if(hit)continue;if(!k)return false;if(k===1){A.set(Math.abs(u),Number(u>0));changed=true}}}return true}
  function dfs(A){nodes++;if(!unit(A))return {no:true};let count=new Map();for(let C of F)if(!C.some(l=>A.get(Math.abs(l))===Number(l>0)))for(let l of C)if(!A.has(Math.abs(l)))count.set(Math.abs(l),(count.get(Math.abs(l))||0)+1);if(!count.size)return {sat:[...A]};let v=[...count].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0],a=dfs(new Map([...A,[v,0]]));if(a.sat)return a;let b=dfs(new Map([...A,[v,1]]));if(b.sat)return b;return {v,a,b}}
  try{let t=dfs(new Map(guard));return {status:t.sat?"SAT":"UNSAT",tree:t,work,nodes}}catch(e){if(e.message!=="cap")throw e;return {status:"UNKNOWN",work,nodes}}
 }
 function replay(F,guard,t){let work=0;function walk(A,t){let changed=true;while(changed){changed=false;for(let i=F.length-1;i>=0;i--){let C=F[i],satisfied=false,unknown=[];for(let l of C){work++;if(!A.has(Math.abs(l)))unknown.push(l);else if(A.get(Math.abs(l))===+(l>0))satisfied=true}if(satisfied)continue;if(!unknown.length)return;if(unknown.length===1){let l=unknown[0];A.set(Math.abs(l),+(l>0));changed=true}}}assert(!t.no&&t.v&&!A.has(t.v),"invalid proof leaf");walk(new Map([...A,[t.v,0]]),t.a);walk(new Map([...A,[t.v,1]]),t.b)}walk(new Map(guard),t);return work}
 function liftSAT(G,N,P,sol){let A=new Map(sol.tree.sat.map(([v,b])=>[v-1,b]));for(let i=P.trail.length-1;i>=0;i--){let t=P.trail[i],w=t.V.reduce((a,v,j)=>a|((A.get(v)||0)<<j),0);assert(t.lift[w]!==undefined,"lift");A.set(t.v,t.lift[w]);for(let v of t.V)if(!A.has(v))A.set(v,0)}let bits=N.map.map(([v,s])=>(A.get(v)||0)^s);for(let [a,b,s] of G.edges)assert((bits[a]^bits[b])===s,"SAT edge");for(let v=0;v<G.types.length;v++){let p=bits.slice(4*v,4*v+4);assert(G.types[v]==="E"?p.every(x=>x===p[0]):p.reduce((a,b)=>a+b,0)===2,"SAT vertex")}return {ports:bits.length,hash:sha(bits.join(""))}}
 function exactAdapter(G,N,inst,source){
  const map=source.representative_ports, terms={};for(let [name,[p,s]] of Object.entries(map)){let [v,t]=N.map[p];terms[name]=[v,t^s]}
  assert(new Set(Object.values(terms).map(x=>x[0])).size===Object.keys(terms).length,"adapter carriers not independent");
  const clauses=inst.dimacs.trimEnd().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1)),expected=[],parents=[];let next=inst.nvars;
  function add(c,id){expected.push(c);parents.push(id)}
  clauses.forEach((c,i)=>{if(!c.length){let z=++next;add([z,z,z],i+1);add([-z,-z,-z],i+1)}else if(c.length<=3){let a=c.slice();while(a.length<3)a.push(a[a.length-1]);add(a,i+1)}else{let prev=++next;add([c[0],c[1],prev],i+1);for(let j=2;j<c.length-2;j++){let z=++next;add([-prev,c[j],z],i+1);prev=z}add([-prev,c[c.length-2],c[c.length-1]],i+1)}});
  assert(JSON.stringify(expected)===JSON.stringify(source.ternary_clauses)&&JSON.stringify(parents)===JSON.stringify(source.original_clause_ids),"split");
  const canon=a=>a.map(x=>x.join(":")).sort().join(","),L=l=>["x"+Math.abs(l),+(l<0)],T=([name,s])=>{let [v,t]=terms[name];return [v,t^s]};
  const seen=new Set();let checks=0;
  for(const row of N.raw){let own=source.vertex_provenance[row.id];assert(own[0]==="clause","owner");let [,id,i,j,k]=own,[a,b,c]=expected[i],t=j===0?[L(a),L(b),["z"+i,0]]:[["z"+i,1],L(c),["f",0]];t.push(["w"+i+"_"+j,0]);assert(parents[i]===id&&(j===0||j===1)&&(k===0||k===1),"owner id");assert(canon(t.map(T))===canon(row.terms),"native row mismatch");let key=i+":"+j+":"+k;assert(!seen.has(key),"duplicate row");seen.add(key);checks++}
  assert(seen.size===4*expected.length,"coverage");
  // Check primitive local OR equivalence and split clause extension using direct semantics.
  let truthChecks=0;for(let f=0;f<2;f++)for(let word=0;word<8;word++){let [a,b,c]=[0,1,2].map(i=>((word>>i)&1)^f),ok=false;for(let z=0;z<2;z++)for(let d=0;d<2;d++)for(let e=0;e<2;e++){truthChecks++;if(a+b+z+d===2&&1-z+c+f+e===2)ok=true}assert(ok===Boolean(word),"local equivalence")}
  return {terms,clauses,checks,truthChecks,ternary:expected.length};
 }
 function verifyMod(A,P){let q=P.modulus,vec=Array(A.terms?Object.keys(A.terms).length:0),coeff=new Map(),rhs=0,checks=0;assert(Number.isInteger(q)&&q>1&&P.rows.length===P.weights.length,"modulus");let literalKey=a=>a.slice().sort((a,b)=>a-b).join(",");for(let i=0;i<P.rows.length;i++){let row=P.rows[i],v=row.v,w=P.weights[i];assert(new Set(v).size===v.length&&v.every(x=>Number.isInteger(x)&&x>0&&A.terms["x"+x]),"row vars");let keys=new Set(row.parents.map(id=>{assert(id>=1&&id<=A.clauses.length,"parent");checks++;return literalKey(A.clauses[id-1])}));assert(keys.has(literalKey(v)),"at least one");for(let j=0;j<v.length;j++)for(let k=j+1;k<v.length;k++){checks++;assert(keys.has(literalKey([-v[j],-v[k]])),"at most one")}
  // source bits = native carrier xor representative sign xor anchor.
  for(let x of v)coeff.set(x,(coeff.get(x)||0)+w);rhs+=w;
 }
 assert([...coeff.values()].every(x=>x%q===0)&&rhs%q!==0,"modular witness");
 return {modulus:q,rows:P.rows.length,checks,nonzero:rhs%q,weightSum:rhs,variables:coeff.size,coefficientMax:Math.max(...coeff.values())};
 }
 for(const id of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL","CYCLIC-3DM-8"]){
  const inst=id==="SAT-CONTROL"?{id,nvars:3,dimacs:"p cnf 3 2\n1 2 3 0\n-1 2 -3 0\n"}:C.find(x=>x.id===id);
  const compiled=compile(inst),G=compiled.network,S=JSON.stringify(G)+"\n",M=JSON.stringify(compiled.source_map)+"\n",h=sha(S),cnfHash=sha(inst.dimacs),mapHash=sha(M),N=S.length*8,entry=R.find(x=>x.alias==="EB-"+id);
  if(entry)assert(entry.sha256===h&&entry.N_bits===N&&entry.source_cnf.sha256===cnfHash&&entry.source_map_sha256===mapHash,"source authentication "+id);
  let norm=normalize(G),out={id,h,N,cnfHash,mapHash,vertices:G.types.length,edges:G.edges.length,roots:norm.roots,rawB:norm.raw.length,joins:norm.joins};
  if(id!=="CYCLIC-3DM-8"){
   let P=project(norm),guard=P.gauge===null?[]:[[P.gauge+1,0]],sol=solve(P.cnf,guard);
   out.projection={start:P.start,final:P.F.length,remaining:P.vs.length,eliminations:P.trail.length,maxScope:P.maxScope,discovery:P.events,independentChecks:P.check,incidenceScans:P.scans,peakRows:P.peak,guard,chartHash:sha(JSON.stringify(P.F)+"\n"),trailHash:sha(JSON.stringify(P.trail)+"\n"),cnfClauses:P.cnf.length};
   out.native=sol;if(sol.status==="UNSAT")out.native.replay=replay(P.cnf,guard,sol.tree);if(sol.status==="SAT")out.native.witness=liftSAT(G,norm,P,sol);
   const F=inst.dimacs.trimEnd().split("\n").slice(1).map(s=>s.split(/\s+/).map(Number).slice(0,-1));let cnf=solve(F,[]);if(cnf.status==="UNSAT")cnf.replay=replay(F,[],cnf.tree);out.companion=cnf;
  }
  const A=exactAdapter(G,norm,inst,compiled.source_map);out.adapter={checkedBalanceRows:A.checks,truthChecks:A.truthChecks,ternary:A.ternary,representatives:Object.keys(A.terms).length};
  if(id==="CYCLIC-3DM-8"){let pr=B.find(x=>x.id===id).proof;out.modular=verifyMod(A,pr);out.modularProof=pr;out.nativeRelativeAnchor=A.terms.f;out.relativePorts=Object.fromEntries([...new Set(pr.rows.flatMap(r=>r.v))].map(v=>[v,A.terms["x"+v]]));let bad=JSON.parse(JSON.stringify(pr));bad.weights[0]=(bad.weights[0]+1)%bad.modulus;let rejected=false;try{verifyMod(A,bad)}catch(e){rejected=true}assert(rejected,"ablation");out.modifiedWeightRejected=true}
  results.push(out);
 }
 return results;
}
console.log(JSON.stringify(work(...process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'))),null,2));
