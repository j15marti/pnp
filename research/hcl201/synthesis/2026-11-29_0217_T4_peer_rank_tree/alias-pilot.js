// Reproduce: node pilot.js compile.js benchmarks.json registry.json tree-deficit.js affine-tree.js
const fs=require('node:fs');
const [cc,bb,rr,tt,aa]=process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'));
const compile=new Function(cc.slice(cc.indexOf('function compile'),cc.indexOf('function auditLocal'))+'\nreturn compile')();
const sha=new Function(tt.slice(tt.indexOf('function sha256'),tt.indexOf('if(typeof require!=="undefined"&&require.main===module)'))+'\nreturn sha256')();
const tree=new Function(tt.slice(0,tt.indexOf('function solve'))+aa.slice(0,aa.indexOf('function tests'))+'\nreturn {plan,affineTree}')();
function alias(C,M){
 let parent=new Map(C.roots.map(v=>[v,v])),sg=new Map(),checks=0;
 function root(v){let s=0;while(parent.get(v)!==v){s^=sg.get(v);v=parent.get(v)}return [v,s]}
 for(let [p,q,b] of M){let [u,x]=root(C.root[p]),[v,y]=root(C.root[q]),rhs=b^C.sign[p]^C.sign[q]^x^y;if(u===v){if(rhs)throw Error("inconsistent aliases");continue}if(u>v)[u,v]=[v,u];parent.set(v,u);sg.set(v,rhs)}
 let F=C.F.map(f=>{let z=f.a.map(root),a=[...new Set(z.map(x=>x[0]))].sort((a,b)=>a-b),S=new Set();for(let w of f.s){checks++;let t=new Map(),ok=true;for(let i=0;i<z.length;i++){let [v,s]=z[i],b=((w>>i)&1)^s;if(t.has(v)&&t.get(v)!==b){ok=false;break}t.set(v,b)}if(ok)S.add(a.reduce((m,v,j)=>m|(t.get(v)<<j),0))}return {a,s:[...S].sort((a,b)=>a-b),o:f.o}});
 return {F,checks,aliasCount:C.roots.filter(v=>root(v)[0]!==v).length};
}
function pilot(compile,sha,tree,B,R){
 const parity=(x)=>{let b=0;while(x){x&=x-1n;b^=1}return b};
 const proj=(w,from,to)=>to.reduce((a,x,i)=>a|(((w>>from.indexOf(x))&1)<<i),0);
 function chart(G){
  let P=G.types.length*4,adj=Array.from({length:P},()=>[]),edges=0;
  const link=(a,b,s)=>{adj[a].push([b,s]);adj[b].push([a,s]);edges++};
  for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)link(4*v,4*v+j,0);
  for(const [a,b,s] of G.edges)link(a,b,s);
  let root=new Int32Array(P).fill(-1),sign=new Uint8Array(P),roots=[];
  for(let p=0;p<P;p++)if(root[p]<0){roots.push(p);root[p]=p;let Q=[p];for(let i=0;i<Q.length;i++)for(const [q,s] of adj[Q[i]]){let v=sign[Q[i]]^s;if(root[q]<0){root[q]=p;sign[q]=v;Q.push(q)}else if(root[q]!==p||sign[q]!==v)throw Error("parity conflict")}}
  let F=[],D=new Map(),occ=0;
  for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){let ports=[0,1,2,3].map(i=>4*v+i),a=[...new Set(ports.map(p=>root[p]))].sort((a,b)=>a-b),s=[];
   for(let w=0;w<2**a.length;w++){occ++;if(ports.reduce((k,p)=>k+(((w>>a.indexOf(root[p]))&1)^sign[p]),0)===2)s.push(w)}
   let key=a+":"+s;if(D.has(key))F[D.get(key)].o.push(v);else{D.set(key,F.length);F.push({a,s,o:[v]})}}
  return {root,sign,roots,F,edges,occ};
 }
 function rank(rows){let m=new Map();for(let x of rows)while(x){let i=x.toString(2).length-1;if(!m.has(i)){m.set(i,x);break}x^=m.get(i)}return m.size}
 function project(F,protect=new Set(),limit=2,cap=4096){
  F=F.slice();let trace=[],count={joins:0,tagVisits:0,pairOutputs:0,refusals:0,peak:0,scans:0};
  function join(f,g){count.joins++;let a=[...new Set([...f.a,...g.a])].sort((a,b)=>a-b),I=f.a.filter(v=>g.a.includes(v));
   if(a.length>24)return null;let M=new Map();for(let w of g.s){count.tagVisits++;let k=proj(w,g.a,I);if(!M.has(k))M.set(k,[]);M.get(k).push(w)}
   let pairs=0;for(let w of f.s){count.tagVisits++;pairs+=M.get(proj(w,f.a,I))?.length||0}if(pairs>cap)return null;
   let s=[];for(let w of f.s)for(let z of M.get(proj(w,f.a,I))||[]){count.pairOutputs++;let out=0;for(let j=0;j<a.length;j++){let v=a[j],i=f.a.indexOf(v);out|=((i>=0?(w>>i)&1:(z>>g.a.indexOf(v))&1)<<j)}s.push(out)}
   count.peak=Math.max(count.peak,s.length);return {a,s,o:[...f.o,...g.o]}
  }
  for(;;){if(F.some(f=>!f.s.length))break;let I=new Map();for(let j=0;j<F.length;j++)for(let v of F[j].a){count.scans++;if(!I.has(v))I.set(v,[]);I.get(v).push(j)}
   let choices=[...I].filter(([v,l])=>!protect.has(v)&&l.length<=limit).map(([v,l])=>({v,l,k:new Set(l.flatMap(j=>F[j].a)).size})).sort((a,b)=>a.k-b.k||a.v-b.v),hit=false;
   for(const {v,l} of choices){let f=F[l[0]];for(let j of l.slice(1)){f=join(f,F[j]);if(!f)break}if(!f){count.refusals++;continue}
    let a=f.a.filter(x=>x!==v),s=[...new Set(f.s.map(w=>proj(w,f.a,a)))].sort((a,b)=>a-b);
    trace.push({v,f});let S=new Set(l);F=F.filter((_,j)=>!S.has(j));if(a.length||!s.length)F.push({a,s,o:f.o});hit=true;break
   }if(!hit)break
  }
  return {F,trace,count}
 }
 function solve(F,cap=10000){
  let vars=[...new Set(F.flatMap(f=>f.a))].sort((a,b)=>a-b),idx=new Map(vars.map((v,i)=>[v,i])),T=F.map(f=>({a:f.a.map(v=>idx.get(v)),s:f.s})),nodes=0,reads=0,forces=0,limit=false;
  function rec(A){if(++nodes>cap){limit=true;return null}for(;;){let change=false;for(let f of T){let or=0,and=(1<<f.a.length)-1,n=0;for(let w of f.s){reads++;if(f.a.some((j,k)=>A[j]>=0&&A[j]!==((w>>k)&1)))continue;n++;or|=w;and&=w}if(!n)return false;for(let k=0;k<f.a.length;k++){let j=f.a[k];if(A[j]<0&&((or>>k)&1)===((and>>k)&1)){A[j]=(or>>k)&1;change=true;forces++}}}if(!change)break}
   let deg=new Int32Array(vars.length);for(let f of T)for(let j of f.a)if(A[j]<0)deg[j]++;let j=-1;for(let i=0;i<A.length;i++)if(A[i]<0&&(j<0||deg[i]>deg[j]))j=i;
   if(j<0)return A;for(let b of [0,1]){let Z=A.slice();Z[j]=b;let z=rec(Z);if(z!==false&&z!==null)return z;if(limit)return null}return false
  }
  let A=new Int8Array(vars.length).fill(-1); // only use explicit symmetry for complement-invariant factors
  if(vars.length&&F.every(f=>f.s.every(w=>f.s.includes(w^((1<<f.a.length)-1)))))A[0]=0;
  let z=rec(A);return {decision:z===null?"UNKNOWN":z===false?"UNSAT":"SAT",nodes,reads,forces,witness:z&&new Map(vars.map((v,i)=>[v,z[i]]))}
 }
 function witness(G,C,P,Z){let x=Z.witness;for(let {v,f} of P.trace.slice().reverse()){let w=f.s.find(w=>f.a.every((a,j)=>a===v||x.get(a)===((w>>j)&1)));if(w===undefined)throw Error("lift");x.set(v,(w>>f.a.indexOf(v))&1)}let bits=Array.from(C.root,(r,i)=>(x.get(r)||0)^C.sign[i]);if(!G.edges.every(([a,b,s])=>(bits[a]^bits[b])===s)||!G.types.every((t,v)=>{let a=bits.slice(v*4,v*4+4);return t==="E"?a.every(x=>x===a[0]):a.reduce((a,b)=>a+b,0)===2}))throw Error("native witness");return bits.length}
 function row(C,p,q,b){let u=C.root[p],v=C.root[q],rhs=b^C.sign[p]^C.sign[q];if(u===v)return {a:[],s:rhs?[]:[0],o:[]};return {a:[u,v].sort((a,b)=>a-b),s:rhs?[1,2]:[0,3],o:[]}}
 function treeStats(F){let ids=[...new Set(F.flatMap(f=>f.a))].sort((a,b)=>a-b),I=new Map(ids.map((v,i)=>[v,i]));let ff=F.map(f=>({a:f.a.map(v=>1n<<BigInt(I.get(v))),s:f.s.map(BigInt)}));return tree.affineTree(ff,tree.plan,12)}
 const peers={"JOINT-24":[[0,10,0],[0,17,0],[0,41,0],[0,208,0],[0,209,0],[0,225,0],[0,233,1],[0,241,1],[0,249,0],[0,416,0],[0,417,1],[0,433,0],[0,441,0],[0,545,0],[0,569,0],[0,577,0],[0,593,0],[0,601,0],[0,609,0],[0,617,0],[0,960,1],[0,961,0],[0,969,0],[0,1689,0],[0,1721,0],[0,2297,1],[0,2633,0],[0,2665,0]],"RANDOM-3CNF-40":[[1,9,0],[0,10,1],[0,16,1],[0,32,1],[0,233,1],[0,320,0],[0,345,1],[0,361,0],[5348,20632,1]]};
 const strip=z=>{let {witness,...t}=z;return t};
 let out=[];
 for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let i=B.instances.find(x=>x.id===id),r=R.instances.find(x=>x.alias==="EB-"+id),g=compile(i),bytes=JSON.stringify(g.network)+"\n",map=JSON.stringify(g.source_map)+"\n";if(sha(bytes)!==r.sha256||bytes.length*8!==r.N_bits||sha(i.dimacs)!==r.source_cnf.sha256||sha(map)!==r.source_map_sha256)throw Error("auth "+id);
  let C=chart(g.network),P=project(C.F),base=solve(P.F); // source-only first
  let M=peers[id],protect=new Set(M.flatMap(([p,q])=>[C.root[p],C.root[q]])),Q=project(C.F,protect),replays=[];
  for(let [p,q,b] of M){let neg=row(C,p,q,b^1),z=solve([...Q.F,neg]);replays.push({p,q,b,normalized:[C.root[p],C.root[q],b^C.sign[p]^C.sign[q]],...strip(z)});if(z.decision!=="UNSAT")throw Error("peer replay "+id)}
  let rid=new Map(C.roots.map((v,j)=>[v,j])),mk=(a)=>a.reduce((x,v)=>x^(1n<<BigInt(rid.get(v))),0n);
  let orig=C.F.map(f=>mk(f.a.filter(v=>{let j=f.a.indexOf(v);return f.s.length&&f.s.every(w=>parity(BigInt(w))===parity(BigInt(f.s[0]))) }))); // parity rows only if fixed; compute all local hull rows below
  orig=[];for(let f of C.F){for(let m=1;m<2**f.a.length;m++)if(f.s.length&&f.s.every(w=>parity(BigInt(w&m))===parity(BigInt(f.s[0]&m))))orig.push(mk(f.a.filter((_,j)=>(m>>j)&1)))}
  let rr=M.map(([p,q])=>mk([C.root[p],C.root[q]])),rank0=rank(orig),rank1=rank([...orig,...rr]),rankT3=rank([...orig,...rr.slice(0,id==="JOINT-24"?28:8)]);
  let H=project([...C.F,...M.map(([p,q,b])=>row(C,p,q,b))]),hybrid=solve(H.F);
  let a=treeStats(P.F),b=treeStats(H.F);
  let cnfF=i.dimacs.trim().split("\n").slice(1).map(l=>{let ls=l.trim().split(/\s+/).map(Number).slice(0,-1),a=[...new Set(ls.map(Math.abs))].sort((a,b)=>a-b),s=[];for(let w=0;w<2**a.length;w++)if(ls.some(l=>((w>>a.indexOf(Math.abs(l)))&1)===(l>0?1:0)))s.push(w);return {a,s,o:[]}});let cnf=solve(cnfF);
  let extra=[];for(let [name,rows] of [["T3",M.slice(0,id==="JOINT-24"?28:8)],["all",M],["remove-first",M.slice(1)]]){let A=alias(C,rows),J=project(A.F),z=solve(J.F);extra.push({name,aliasCount:A.aliasCount,checks:A.checks,retired:J.trace.length,factors:J.F.length,owners:J.F.flatMap(f=>f.o).length,tableRows:J.F.reduce((s,f)=>s+f.s.length,0),cost:J.count,terminal:strip(z),tree:treeStats(J.F)});}let sparse=project(P.F,new Set(),10000,4096);extra.push({name:"source-only-sparse-coordinate-joins",retired:sparse.trace.length,factors:sparse.F.length,cost:sparse.count,terminal:strip(solve(sparse.F)),tree:treeStats(sparse.F)});out.push({id,extra});
 }
 let controls=[];for(let n of [4,8,16])for(let bad of [false,true]){let clauses=Array.from({length:n},(_,i)=>[-(i+1),(i+1)%n+1]);clauses.push([1]);if(bad)clauses.push([-n]);let d=`p cnf ${n} ${clauses.length}\n`+clauses.map(a=>a.join(" ")+" 0\n").join(""),g=compile({nvars:n,dimacs:d}),C=chart(g.network),P=project(C.F),z=solve(P.F);if(z.decision!==(bad?"UNSAT":"SAT"))throw Error("control");controls.push({n,bad,sha:sha(JSON.stringify(g.network)+"\n"),N:(JSON.stringify(g.network)+"\n").length*8,...strip(z),physicalWitness:bad?0:witness(g.network,C,P,z),retired:P.trace.length,cost:P.count})}
 return {out,controls};
}

console.log(JSON.stringify(pilot(compile,sha,tree,JSON.parse(bb),JSON.parse(rr)),null,2));
