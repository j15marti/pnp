// node source-only-2adic.js registry.json compile.js benchmarks.json
const fs=require('node:fs');
const assert=(x,m)=>{if(!x)throw Error(m)};
function sha(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19], b=new Uint8Array(Math.ceil((s.length+9)/64)*64);for(let i=0;i<s.length;i++){if(s.charCodeAt(i)>127)throw Error("nonascii");b[i]=s.charCodeAt(i)}b[s.length]=128;let len=s.length*8;for(let i=0;i<8;i++){b[b.length-1-i]=len%256;len=Math.floor(len/256)}const w=new Uint32Array(64),rr=(a,n)=>(a>>>n)|(a<<(32-n));
 for(let o=0;o<b.length;o+=64){for(let i=0;i<16;i++)w[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i-7]+(rr(y,17)^rr(y,19)^(y>>>10)))>>>0}let [a,c,d,e,f,g,h,j]=H;for(let i=0;i<64;i++){let t=(j+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[i]+w[i])>>>0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))>>>0;j=h;h=g;g=f;f=(e+t)>>>0;e=d;d=c;c=a;a=(t+u)>>>0}let z=[a,c,d,e,f,g,h,j];for(let i=0;i<8;i++)H[i]=(H[i]+z[i])>>>0}
 return H.map(x=>x.toString(16).padStart(8,"0")).join("");
}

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

function run(reg,co,corp){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const compile=Function(co.slice(co.indexOf("function compile("),co.indexOf("function auditLocal("))+";return compile")();
 const R=JSON.parse(reg).instances,C=JSON.parse(corp).instances;
 const key=c=>c.slice().sort((a,b)=>a-b).join(",");
 const mod=(x,q)=>((x%q)+q)%q;
 function acquire(P){
   let pool=new Map(),probes=0,checks=0,skipped=0;
   const g=P.gauge,bit=(w,i)=>(w>>>i)&1;
   const factors=P.F.map(f=>{let i=f.vs.indexOf(g);return i<0?f:{vs:f.vs.filter(v=>v!==g),rows:f.rows.filter(w=>!bit(w,i)).map(w=>(w&((1<<i)-1))|((w>>>(i+1))<<i)),ids:f.ids}});
   for(let j=0;j<factors.length;j++){let f=factors[j],k=f.vs.length;if(k>10){skipped++;continue}
    for(let mask=1;mask<2**k;mask++){
      let inds=Array.from({length:k},(_,i)=>i).filter(i=>bit(mask,i)),s=new Set();
      for(let w of f.rows){checks++;s.add(w&mask)}
      for(let a=0;a<2**inds.length;a++){probes++;let w=inds.reduce((z,i,l)=>z|(bit(a,l)<<i),0);if(s.has(w))continue;
       let clause=inds.map(i=>bit(w,i)?-(f.vs[i]+1):f.vs[i]+1),id=key(clause);if(!pool.has(id))pool.set(id,{clause,factor:j});
      }
    }
   }
   let rows=[],seen=new Set(),candidateChecks=0;
   for(let item of pool.values()){let l=item.clause;if(l.length<2)continue;let parents=[item],ok=true;
    for(let i=0;i<l.length&&ok;i++)for(let j=i+1;j<l.length;j++){candidateChecks++;let p=pool.get(key([-l[i],-l[j]]));if(!p){ok=false;break}parents.push(p)}
    if(ok){let c=l.map(v=>[Math.abs(v)-1,v<0?-1:1]).sort((a,b)=>a[0]-b[0]),b=1-l.filter(v=>v<0).length,k=JSON.stringify([c,b]);if(!seen.has(k)){seen.add(k);rows.push({terms:c,b,parents})}}
   }
   return {rows,factors,pool:pool.size,probes,checks,candidateChecks,skipped};
 }
 function modular(rows,vars,q0){
   let q=q0,scale=1,m=rows.length,n=vars.length,idx=new Map(vars.map((v,i)=>[v,i])),ops=0,divisions=0,pivots=0,cap=30000000;
   let A=rows.map((r,i)=>{let a=Array(n+1).fill(0),y=Array(m).fill(0);for(let [v,c] of r.terms)a[idx.get(v)]=mod(c,q);a[n]=mod(r.b,q);y[i]=1;return {a,y}});
   const emit=(r,k)=>({status:"UNSAT",weights:r.y.map(v=>mod(v*k,q0)),ops,divisions,pivots,modulus:q0,stageModulus:q});
   while(q>1&&A.length){let p=-1,col=-1;
    for(let i=0;i<A.length&&p<0;i++)for(let j=0;j<n;j++){ops++;if(A[i].a[j]&1){p=i;col=j;break}}
    if(p<0){let r=A.find(r=>r.a[n]&1);if(r)return emit(r,q/2);for(let r of A)r.a=r.a.map(v=>v/2);q/=2;scale*=2;divisions++;continue}
    let r=A.splice(p,1)[0],inv=1;while(mod(inv*r.a[col],q)!==1)inv+=2;
    r.a=r.a.map(v=>mod(v*inv,q));r.y=r.y.map(v=>mod(v*inv,q0));pivots++;
    for(let t of A){let z=t.a[col];if(!z)continue;ops+=n+1+m;if(ops>cap)return {status:"UNKNOWN",ops,divisions,pivots,modulus:q0};for(let j=0;j<=n;j++)t.a[j]=mod(t.a[j]-z*r.a[j],q);for(let j=0;j<m;j++)t.y[j]=mod(t.y[j]-z*r.y[j],q0)}
   }
   return {status:"CONSISTENT_RELAXATION",ops,divisions,pivots,modulus:q0};
 }
 function audit(ac,cert){
   let a=new Map(),b=0,checks=0,parents=0;const q=cert.modulus,weights=cert.weights;
   for(let i=0;i<ac.rows.length;i++){if(!weights[i])continue;let r=ac.rows[i],p=r.parents,first=p[0].clause;
    assert(first.length===r.terms.length,"row width");assert(key(first)===key(r.terms.map(([v,c])=>c*(v+1)))&&r.b===1-first.filter(x=>x<0).length,"signed row");
    let s=new Set(p.slice(1).map(x=>key(x.clause)));for(let j=0;j<first.length;j++)for(let k=j+1;k<first.length;k++)assert(s.has(key([-first[j],-first[k]])),"pair");
    for(let x of p){let f=ac.factors[x.factor];assert(x.clause.every(l=>f.vs.includes(Math.abs(l)-1)),"factor scope");for(let w of f.rows){checks++;assert(x.clause.some(l=>((w>>>f.vs.indexOf(Math.abs(l)-1))&1)===Number(l>0)),"bad parent")}parents++}
    for(let [v,c] of r.terms)a.set(v,(a.get(v)||0)+weights[i]*c);b+=weights[i]*r.b;
   }
   assert([...a.values()].every(v=>mod(v,q)===0)&&mod(b,q)!==0,"bad modular certificate");
   return {parentChecks:parents,supportChecks:checks,weightedRhs:b,remainder:mod(b,q),coefficients:[...a].sort((a,b)=>a[0]-b[0]),nonzeroWeights:weights.filter(Boolean).length};
 }
 let results=[];
 for(let id of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL","CYCLIC-3DM-8"]){
   let inst=id==="SAT-CONTROL"?{id,nvars:3,dimacs:"p cnf 3 2\n1 2 3 0\n-1 2 -3 0\n"}:C.find(x=>x.id===id),G=compile(inst),S=JSON.stringify(G.network)+"\n",h=sha(S),N=S.length*8,e=R.find(x=>x.alias==="EB-"+id);if(e)assert(h===e.sha256&&N===e.N_bits&&sha(inst.dimacs)===e.source_cnf.sha256&&sha(JSON.stringify(G.source_map)+"\n")===e.source_map_sha256,"auth");
   let norm=normalize(G.network),P=project(norm),ac=acquire(P),vars=P.vs.filter(v=>v!==P.gauge),res=modular(ac.rows,vars,16);
   let verification=res.status==="UNSAT"?audit(ac,res):null;
   results.push({id,h,N,vertices:G.network.types.length,edges:G.network.edges.length,guard:P.gauge===null?[]:[[P.gauge,0]],chartHash:sha(JSON.stringify(P.F)+"\n"),projection:{eliminations:P.trail.length,remaining:P.vs.length,discovery:P.events,check:P.check,incidenceScans:P.scans,maxScope:P.maxScope},normalized:{joins:norm.joins,roots:norm.roots,rawB:norm.raw.length},acquisition:{rows:ac.rows.length,pool:ac.pool,probes:ac.probes,checks:ac.checks,candidateChecks:ac.candidateChecks,skipped:ac.skipped},res,verification,rows:ac.rows,checkedFactors:verification?ac.factors:undefined});
 }
 return results;
}
console.log(JSON.stringify(run(...process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'))),null,2));
