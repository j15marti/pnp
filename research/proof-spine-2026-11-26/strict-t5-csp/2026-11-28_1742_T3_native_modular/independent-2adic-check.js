// node independent-2adic-check.js registry.json compile.js benchmarks.json source-only-2adic-results.json
const fs=require('node:fs');
function sha(s){
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19], b=new Uint8Array(Math.ceil((s.length+9)/64)*64);for(let i=0;i<s.length;i++){if(s.charCodeAt(i)>127)throw Error("nonascii");b[i]=s.charCodeAt(i)}b[s.length]=128;let len=s.length*8;for(let i=0;i<8;i++){b[b.length-1-i]=len%256;len=Math.floor(len/256)}const w=new Uint32Array(64),rr=(a,n)=>(a>>>n)|(a<<(32-n));
 for(let o=0;o<b.length;o+=64){for(let i=0;i<16;i++)w[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i-7]+(rr(y,17)^rr(y,19)^(y>>>10)))>>>0}let [a,c,d,e,f,g,h,j]=H;for(let i=0;i<64;i++){let t=(j+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[i]+w[i])>>>0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))>>>0;j=h;h=g;g=f;f=(e+t)>>>0;e=d;d=c;c=a;a=(t+u)>>>0}let z=[a,c,d,e,f,g,h,j];for(let i=0;i<8;i++)H[i]=(H[i]+z[i])>>>0}
 return H.map(x=>x.toString(16).padStart(8,"0")).join("");
}


function check(reg,co,corp,data){
 const assert=(x,m)=>{if(!x)throw Error(m)},compile=Function(co.slice(co.indexOf("function compile("),co.indexOf("function auditLocal("))+";return compile")();
 const target=JSON.parse(data).results.find(x=>x.id==="CYCLIC-3DM-8"),entry=JSON.parse(reg).instances.find(x=>x.alias==="EB-CYCLIC-3DM-8"),inst=JSON.parse(corp).instances.find(x=>x.id==="CYCLIC-3DM-8"),C=compile(inst),G=C.network,S=JSON.stringify(G)+"\n";
 assert(sha(S)===target.h&&target.h===entry.sha256&&8*S.length===entry.N_bits&&sha(inst.dimacs)===entry.source_cnf.sha256,"auth");
 const n=4*G.types.length,adj=Array.from({length:n},()=>[]),degree=new Uint8Array(n),pairs=new Set();let arcs=0;
 function edge(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 for(const [a,b,s] of G.edges){let u=a>>2,v=b>>2,k=[Math.min(u,v),Math.max(u,v)].join(":");assert(a>=0&&b>=0&&a<n&&b<n&&u!==v&&!pairs.has(k)&&!degree[a]&&!degree[b]&&(s===0||s===1),"native edge");degree[a]++;degree[b]++;pairs.add(k);edge(a,b,s)}
 assert(degree.every(x=>x===1),"native degree");for(let v=0;v<G.types.length;v++){assert(G.types[v]==="E"||G.types[v]==="B","type");if(G.types[v]==="E")for(let j=1;j<4;j++)edge(4*v,4*v+j,0)}
 let root=new Int32Array(n).fill(-1),sign=new Uint8Array(n),roots=0;
 for(let v=0;v<n;v++){if(root[v]>=0)continue;roots++;root[v]=v;let Q=[v];for(let i=0;i<Q.length;i++){let u=Q[i];for(let [w,s] of adj[u]){arcs++;if(root[w]<0){root[w]=v;sign[w]=sign[u]^s;Q.push(w)}else assert(root[w]===v&&sign[w]===(sign[u]^s),"parity")}}}
 let F=[],seen=new Map(),sourceWords=0,pairTests=0,scans=0,eliminations=0;
 const uniq=a=>[...new Set(a)].sort((a,b)=>a-b),bit=(w,i)=>(w>>>i)&1;
 for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){let p=[4*v,4*v+1,4*v+2,4*v+3],vs=uniq(p.map(i=>root[i])),rows=[];for(let w=0;w<2**vs.length;w++){sourceWords++;if(p.reduce((a,i)=>a+(bit(w,vs.indexOf(root[i]))^sign[i]),0)===2)rows.push(w)}let k=vs.join(",")+":"+rows.join(",");if(seen.has(k))seen.get(k).ids.push(v);else{let a={vs,rows,ids:[v]};seen.set(k,a);F.push(a)}}
 while(true){let I=new Map();for(let i=0;i<F.length;i++)for(let v of F[i].vs){scans++;if(!I.has(v))I.set(v,[]);I.get(v).push(i)}let best=null;
 for(let [v,js] of I){if(js.length>2)continue;let U=uniq(js.flatMap(i=>F[i].vs));if(U.length>10)continue;if(!best||U.length<best.U.length||(U.length===best.U.length&&v<best.v))best={v,js,U}}
 if(!best)break;let {v,js,U}=best,vs=U.filter(x=>x!==v),p=js.map(i=>F[i]),R=new Set();
 for(let a of p[0].rows)for(let b of p.length===2?p[1].rows:[0]){pairTests++;let A=new Map(p[0].vs.map((u,j)=>[u,bit(a,j)])),ok=true;if(p.length===2)for(let j=0;j<p[1].vs.length;j++){let u=p[1].vs[j],z=bit(b,j);if(A.has(u)&&A.get(u)!==z){ok=false;break}A.set(u,z)}if(ok)R.add(vs.reduce((s,u,j)=>s+(A.get(u)<<j),0))}
 let rows=[...R].sort((a,b)=>a-b);F=F.filter((_,i)=>!js.includes(i));if(rows.length!==2**vs.length)F.push({vs,rows,ids:p.flatMap(f=>f.ids)});eliminations++;if(!rows.length)break;
 }
 assert(sha(JSON.stringify(F)+"\n")===target.chartHash,"independent chart");
 const g=target.guard[0][0];let factors=F.map(f=>{let i=f.vs.indexOf(g);return i<0?f:{vs:f.vs.filter(v=>v!==g),rows:f.rows.filter(w=>!bit(w,i)).map(w=>f.vs.filter(v=>v!==g).reduce((z,v,j)=>z+(bit(w,f.vs.indexOf(v))<<j),0)),ids:f.ids}});
 assert(JSON.stringify(factors)===JSON.stringify(target.checkedFactors),"guarded tables");
 const weights=target.res.weights,q=target.res.modulus,coeff=new Map();let rhs=0,checks=0,parents=0,nonzero=0;
 for(let i=0;i<target.rows.length;i++){let w=weights[i];if(!w)continue;nonzero++;let row=target.rows[i],ls=row.parents[0].clause;assert(ls.length===new Set(ls.map(Math.abs)).size,"unique");
 let k=l=>l.slice().sort((a,b)=>a-b).join(","),pairset=new Set(row.parents.slice(1).map(p=>k(p.clause)));for(let a=0;a<ls.length;a++)for(let b=a+1;b<ls.length;b++)assert(pairset.has(k([-ls[a],-ls[b]])),"pair");
 for(let p of row.parents){let f=factors[p.factor];assert(p.clause.every(l=>f.vs.includes(Math.abs(l)-1)),"parent scope");for(let a of f.rows){checks++;assert(p.clause.some(l=>bit(a,f.vs.indexOf(Math.abs(l)-1))===+(l>0)),"parent violation")}parents++}
 // reconstruct integer coefficients directly from signed clauses; ignore stored row coefficients
 for(let l of ls){let v=Math.abs(l)-1;coeff.set(v,(coeff.get(v)||0)+w*(l>0?1:-1))}rhs+=w*(1-ls.filter(l=>l<0).length);
 }
 assert([...coeff.values()].every(v=>v%q===0)&&rhs%q!==0,"modular");
 return {instance_id:"STRICT-EB4-v1:sha256:"+target.h,N:target.N,original_ids:{vertices:[0,G.types.length-1],ports:[0,n-1],edges:[0,G.edges.length-1]},chartHash:target.chartHash,guard:target.guard,roots,arcs,sourceWords,pairTests,incidenceScans:scans,eliminations,factors:F.length,parents,checks,nonzeroWeights:nonzero,modulus:q,weightedRhs:rhs,remainder:((rhs%q)+q)%q,status:"UNSAT"};
}
console.log(JSON.stringify(check(...process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'))),null,2));
