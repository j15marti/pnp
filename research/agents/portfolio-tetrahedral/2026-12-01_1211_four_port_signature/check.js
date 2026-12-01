function shaAscii(s){
 const p=[],K=[],H=[];for(let n=2;p.length<64;n++){if(p.some(q=>n%q===0))continue;p.push(n);if(H.length<8)H.push(Math.floor((Math.sqrt(n)%1)*4294967296)|0);K.push(Math.floor((Math.cbrt(n)%1)*4294967296)|0)}
 const n=s.length,N=Math.ceil((n+9)/64)*64,buf=new Uint8Array(N);for(let i=0;i<n;i++){if(s.charCodeAt(i)>127)throw Error("nonascii");buf[i]=s.charCodeAt(i)}buf[n]=128;let L=n*8;for(let i=0;i<8;i++){buf[N-1-i]=L%256;L=Math.floor(L/256)}
 const R=(a,b)=>(a>>>b)|(a<<(32-b)),w=new Int32Array(64);
 for(let k=0;k<N;k+=64){for(let i=0;i<16;i++)w[i]=(buf[k+4*i]<<24)|(buf[k+4*i+1]<<16)|(buf[k+4*i+2]<<8)|buf[k+4*i+3];for(let i=16;i<64;i++){let a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(R(a,7)^R(a,18)^(a>>>3))+w[i-7]+(R(b,17)^R(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){let t=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}for(let i=0;i<8;i++)H[i]=(H[i]+[a,b,c,d,e,f,g,h][i])|0}
 return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}
function run(src,cor,reg,sha){
 const assert=(x,s)=>{if(!x)throw Error(s)},seq=n=>Array.from({length:n},(_,i)=>i),uniq=a=>[...new Set(a)].sort((a,b)=>a-b),parity=x=>{let p=0;while(x){p^=x&1;x>>>=1}return p};
 assert(sha("")==="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","sha empty");assert(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha abc");
 // Deterministic augmenting-path blossom implementation, adjacency-list graph.
 function perfect(G){const n=G.length;if(n%2)return false;const mt=seq(n).map(()=>-1);let p,base,used,bl;
  function lca(a,b){let seen=new Uint8Array(n);while(true){a=base[a];seen[a]=1;if(mt[a]<0)break;a=p[mt[a]]}while(true){b=base[b];if(seen[b])return b;b=p[mt[b]]}}
  function mark(v,b,c){while(base[v]!==b){bl[base[v]]=bl[base[mt[v]]]=1;p[v]=c;c=mt[v];v=p[mt[v]]}}
  function path(root){used=new Uint8Array(n);p=seq(n).map(()=>-1);base=seq(n);let q=[root];used[root]=1;for(let k=0;k<q.length;k++){let v=q[k];for(const u of G[v]){if(base[v]===base[u]||mt[v]===u)continue;if(u===root||(mt[u]>=0&&p[mt[u]]>=0)){let b=lca(v,u);bl=new Uint8Array(n);mark(v,b,u);mark(u,b,v);for(let i=0;i<n;i++)if(bl[base[i]]){base[i]=b;if(!used[i]){used[i]=1;q.push(i)}}}else if(p[u]<0){p[u]=v;if(mt[u]<0)return u;let t=mt[u];used[t]=1;q.push(t)}}}return -1}
  for(let i=0;i<n;i++)if(mt[i]<0){let v=path(i);if(v<0)continue;while(v>=0){let u=p[v],w=mt[u];mt[v]=u;mt[u]=v;v=w}}
  return mt.every(v=>v>=0);
 }
 // Each B has four ports; an internal wire is [port,port,sign]. Stubs are ordered ports.
 function check(n,E,P,w){const G=seq(6*n).map(()=>[]);const add=(a,b)=>{G[a].push(b);G[b].push(a)},node=()=>{G.push([]);return G.length-1};for(let v=0;v<n;v++)for(let j=0;j<4;j++)for(let t=0;t<2;t++)add(4*v+j,4*n+2*v+t);
  for(const [a,b,s] of E)if(s){let t=node();add(a,t);add(b,t)}else add(a,b);
  for(let j=0;j<P.length;j++)if(!((w>>j)&1))add(P[j],node());return perfect(G)
 }
 function signature(n,E,P){const s=E.reduce((x,e)=>x^e[2],0),out=[];for(let w=0;w<2**P.length;w++)if(parity(w)===s&&check(n,E,P,w))out.push(w);return out}
 function brute(n,E,P){const out=[];for(let w=0;w<2**P.length;w++){let found=false;for(let x=0;x<2**E.length&&!found;x++){const C=new Int8Array(n);E.forEach(([a,b,s],j)=>{let t=(x>>j)&1;C[a>>2]+=t;C[b>>2]+=t^s});P.forEach((p,j)=>C[p>>2]+=(w>>j)&1);found=C.every(x=>x===2)}if(found)out.push(w)}return out}
 let seed=20261201;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/2**32*n)};
 function region(n,removed){let edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if([1,2,n-1,n-2].includes(j-i))edges.push([i,j,rnd(2)]);const U=seq(n).map(()=>0);let E=[],P=[];edges.forEach(([a,b,s],i)=>{let x=4*a+U[a]++,y=4*b+U[b]++;if(removed.includes(i))P.push(x,y);else E.push([x,y,s])});assert(U.every(x=>x===4),"degree");return {n,E,P}}
 const hist={},bySize={},large=[];let cases=0,words=0;for(let n=5;n<=7;n++)for(let t=0;t<45;t++){let h=t%3,removed=[];while(removed.length<h){let j=rnd(2*n);if(!removed.includes(j))removed.push(j)}let {E,P}=region(n,removed);let a=signature(n,E,P),b=brute(n,E,P);assert(String(a)===String(b),"brute mismatch");let s=E.reduce((x,e)=>x^e[2],0);assert(h===0?a.length===Number(s===0):h===1?a.length===2:[6,8].includes(a.length),"classification");cases++;words+=2**P.length;hist[`${P.length}/${a.length}`]=(hist[`${P.length}/${a.length}`]||0)+1}
 // Single B is the six-word control. Connected K4 with four stubs realizes all eight for zero signs.
 let s=signature(1,[],[0,1,2,3]);assert(s.length===6,"single B");
 let E=[],P=[],U=seq(4).map(()=>0);for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)E.push([4*i+U[i]++,4*j+U[j]++,0]);for(let i=0;i<4;i++)P.push(4*i+3);assert(signature(4,E,P).length===8,"K4");
 for(let n of [8,16,32,64,128,256]){let {E,P}=region(n,[0,3]),a=signature(n,E,P);assert([6,8].includes(a.length),"large");large.push({n,edges:E.length,words:a.length})}
 // Native signed equality acquisition. Each low-degree phase is an internal edge (two occurrences); each high phase incidence is a distinct boundary stub.
 function acquire(G){const {types,edges}=G,n=types.length,adj=seq(n).map(()=>[]),B=seq(n).map(()=>[]),p=seq(n).map(()=>-1),off=seq(n).map(()=>0);let id=0;for(const [a,b,s] of edges){let u=a>>2,v=b>>2;adj[u].push([v,s]);adj[v].push([u,s])}
  for(let i=0;i<n;i++)if(types[i]==="E"&&p[i]<0){p[i]=id++;let q=[i];for(const u of q)for(const [v,s] of adj[u])if(types[v]==="E"){let b=off[u]^s;if(p[v]<0){p[v]=p[u];off[v]=b;q.push(v)}else assert(off[v]===b,"E conflict")}}
  for(const [a,b,s] of edges){let u=a>>2,v=b>>2;if(types[u]==="B"&&types[v]==="B"){B[u].push([id,0]);B[v].push([id++,s])}else if(types[u]!==types[v]){if(types[u]==="E")[u,v]=[v,u];B[u].push([p[v],off[v]^s])}}
  return B.filter((_,i)=>types[i]==="B");
 }
 function project(B){const L=new Map();B.forEach((r,i)=>r.forEach(([v,s],j)=>{if(!L.has(v))L.set(v,[]);L.get(v).push([i,j,s])}));const pa=seq(B.length);function root(i){while(pa[i]!==i)i=pa[i];return i}for(let a of L.values())if(a.length===2)pa[root(a[1][0])]=root(a[0][0]);const groups=new Map();B.forEach((r,i)=>{let j=root(i);if(!groups.has(j))groups.set(j,[]);groups.get(j).push(i)});
  let F=[],counts={},comparisons=0,checks=0;
  for(const C of groups.values()){let E=[],P=[],Bnd=[],loc=new Map(C.map((v,i)=>[v,i])),vars=uniq(C.flatMap(i=>B[i].map(t=>t[0])));for(const v of vars){let a=L.get(v);if(a.length===2){let [i,j,s]=a[0],[k,l,t]=a[1];E.push([4*loc.get(i)+j,4*loc.get(k)+l,s^t])}else{for(const [i,j,s] of a)if(loc.has(i)){P.push(4*loc.get(i)+j);Bnd.push([v,s])}}}
   const out=uniq(Bnd.map(t=>t[0]));assert(out.length<=16&&vars.length<=16,"cap");let R=[];for(let x=0;x<2**out.length;x++){let w=0;Bnd.forEach(([v,s],j)=>w|=((((x>>out.indexOf(v))&1)^s)<<j));checks++;if(check(C.length,E,P,w))R.push(x)}
   let old=new Set();for(let x=0;x<2**vars.length;x++)if(C.every(i=>B[i].reduce((s,[v,b])=>s+(((x>>vars.indexOf(v))&1)^b),0)===2)){let w=0;out.forEach((v,j)=>w|=((x>>vars.indexOf(v))&1)<<j);old.add(w)}assert(String(R)===String([...old].sort((a,b)=>a-b)),"native projection");comparisons++;
   let key=`ports${P.length}/vars${out.length}`;counts[key]=(counts[key]||0)+1;F.push({v:out,R});
  }return {F,counts,comparisons,checks}
 }
 function pin(f,v,b){let k=f.v.indexOf(v);if(k<0)return f;return {v:f.v.filter(x=>x!==v),R:f.R.filter(x=>((x>>k)&1)===b).map(x=>(x&((1<<k)-1))|((x>>(k+1))<<k))}}
 function join(F){let count=0;while(!F.some(f=>!f.R.length)){F=F.filter(f=>f.R.length!==2**f.v.length);const I=new Map();F.forEach((f,i)=>f.v.forEach(v=>{if(!I.has(v))I.set(v,[]);I.get(v).push(i)}));let best=null;for(const [v,is] of I)if(is.length<=2){let u=uniq(is.flatMap(i=>F[i].v));if(u.length<=5&&(!best||u.length<best.u.length||u.length===best.u.length&&v<best.v))best={v,is,u}}if(!best)break;let {v,is,u}=best,out=u.filter(x=>x!==v),S=new Set();for(let x=0;x<2**u.length;x++)if(is.every(i=>{let y=0;F[i].v.forEach((j,k)=>y|=((x>>u.indexOf(j)&1)<<k));return F[i].R.includes(y)})){let y=0;out.forEach((j,k)=>y|=((x>>u.indexOf(j)&1)<<k));S.add(y)}F=F.filter((_,i)=>!is.includes(i));F.push({v:out,R:[...S]});count++}return {F,count}}
 function dpll(A){let nodes=0;function rec(A){if(++nodes>20000)throw Error("DPLL cap");while(true){if(A.some(c=>!c.length))return false;if(!A.length)return true;let u=A.find(c=>c.length===1);if(!u)break;let l=u[0];A=A.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l))}let ct=new Map();A.forEach(c=>c.forEach(l=>ct.set(Math.abs(l),(ct.get(Math.abs(l))||0)+1)));let v=[...ct].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];return rec([...A,[v]])||rec([...A,[-v]])}return {sat:rec(A),nodes}}
 function clauses(F){let A=[];for(let f of F){let S=new Set(f.R);for(let x=0;x<2**f.v.length;x++)if(!S.has(x))A.push(f.v.map((v,k)=>(x>>k&1)?-(v+1):v+1))}return A}
 let compile=new Function(src.slice(src.indexOf("function compile"),src.indexOf("function auditLocal"))+";return compile;")(),corpus=JSON.parse(cor),registry=JSON.parse(reg),native=[];
 for(const id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(v=>v.id===id),r=registry.instances.find(v=>v.source_cnf.alias===id),G=compile(x).network,bytes=JSON.stringify(G)+"\n";assert(bytes.length*8===r.N_bits&&sha(bytes)===r.sha256&&sha(x.dimacs)===r.source_cnf.sha256,"native auth");let q=project(acquire(G)),ct=new Map();for(let f of q.F)for(let v of f.v)ct.set(v,(ct.get(v)||0)+1);let g=[...ct].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];let j=join(q.F.map(f=>pin(f,g,0))),z=dpll(clauses(j.F)),orig=dpll(x.dimacs.trim().split("\n").slice(1).map(l=>l.split(/\s+/).map(Number).filter(Boolean)));assert(z.sat===false&&orig.sat===false,"native decision");native.push({id,N:r.N_bits,sha:r.sha256,regions:q.comparisons,boundaries:q.counts,matchingTests:q.checks,joins:j.count,residual:uniq(j.F.flatMap(f=>f.v)).length,native:z,source:orig})}
 const pcm=[];for(let n of [4,6,8,10,12,24,48,96]){let count=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let x=[a,b];for(let j=2;j<n;j++)x.push(1^x[j-1]^x[j-2]);if(x.every((v,i)=>v+x[(i+1)%n]+x[(i+2)%n]===1))count++}assert(count===(n%3===0?3:0),"pcm");if(n<=12){let c=0;for(let w=0;w<2**n;w++)if(seq(n).every(i=>((w>>i)&1)+((w>>((i+1)%n))&1)+((w>>((i+2)%n))&1)===1))c++;assert(c===count,"pcm brute")}pcm.push({n,count})}
 // Three local equalities/disequality: all pairs satisfiable, joint impossible.
 let masks=[0,0,1],pairCounts=[],all=0;for(let drop=0;drop<3;drop++){let c=0;for(let w=0;w<8;w++)if(seq(3).every(i=>i===drop||(((w>>i)&1)^((w>>((i+1)%3))&1))===masks[i]))c++;pairCounts.push(c)}for(let w=0;w<8;w++)if(seq(3).every(i=>(((w>>i)&1)^((w>>((i+1)%3))&1))===masks[i]))all++;assert(pairCounts.every(v=>v===2)&&all===0,"odd ring");
 return {cases,words,hist,large,native,pcm,pairCounts,all};
}
const fs=require('node:fs'),crypto=require('node:crypto'); const b='research/coordination/'; console.log(JSON.stringify(run(fs.readFileSync(b+'shared-eb-2026-11-27/compile.js','utf8'),fs.readFileSync(b+'shared-unsat-2026-11-27/benchmarks.json','utf8'),fs.readFileSync(b+'shared-eb-2026-11-27/instance-registry-v1.json','utf8'),s=>crypto.createHash('sha256').update(s,'ascii').digest('hex')),null,2));
