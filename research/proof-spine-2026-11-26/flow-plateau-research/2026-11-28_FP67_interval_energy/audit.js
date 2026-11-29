function audit(net,R){
 // independently rebuild signed components by BFS, selecting least port index
 const n=net.types.length*4,adj=Array.from({length:n},()=>[]);let edges=0;
 function add(a,b,s){adj[a].push([b,s]);adj[b].push([a,s]);edges++}
 for(const [a,b,s] of net.edges)add(a,b,s);
 for(let i=0;i<net.types.length;i++)if(net.types[i]==="E")for(let j=1;j<4;j++)add(4*i,4*i+j,0);
 let root=new Int32Array(n).fill(-1),sign=new Uint8Array(n),visits=0;
 for(let a=0;a<n;a++)if(root[a]<0){let Q=[a];root[a]=a;for(let i=0;i<Q.length;i++){let x=Q[i];for(let [y,s] of adj[x]){visits++;if(root[y]<0){root[y]=a;sign[y]=sign[x]^s;Q.push(y)}else if(root[y]!==a||sign[y]!== (sign[x]^s))throw Error("inconsistent hard graph")}}}
 const allOwners=new Set();let privateOwner=new Map(),tableChecks=0,rowChecks=0,maxScope=0;const keep=new Set(R.vars);
 for(let j=0;j<R.factors.length;j++){let F=R.factors[j],V=[...new Set(F.owners.flatMap(i=>[0,1,2,3].map(k=>root[4*i+k])))].sort((a,b)=>a-b);
  let W=V.filter(v=>keep.has(v));if(JSON.stringify(W)!==JSON.stringify(F.v))throw Error("scope mismatch "+j);
  for(let v of V)if(!keep.has(v)){if(privateOwner.has(v)&&privateOwner.get(v)!==j)throw Error("private overlap");privateOwner.set(v,j)}
  for(let i of F.owners){if(net.types[i]!=="B"||allOwners.has(i))throw Error("owner");allOwners.add(i)}
  maxScope=Math.max(maxScope,V.length);if(V.length>20)throw Error("audit cap");
  const M=Array(F.c.length).fill(Infinity),ports=F.owners.map(i=>[0,1,2,3].map(k=>[V.indexOf(root[4*i+k]),sign[4*i+k]]));
  for(let a=0;a<2**V.length;a++){let y=W.reduce((b,v,i)=>b|(((a>>V.indexOf(v))&1)<<i),0),c=0;for(let P of ports){rowChecks++;c+=Number(P.reduce((z,[i,s])=>z+(((a>>i)&1)^s),0)!==2)}M[y]=Math.min(M[y],c)}
  for(let a=0;a<M.length;a++){tableChecks++;if(M[a]!==F.c[a])throw Error("table mismatch "+j+" "+a+" "+M[a]+" "+F.c[a])}
 }
 if(allOwners.size!==net.types.filter(x=>x==="B").length)throw Error("owner omission");
 let assignment=new Map(R.upper.rootAssignments),port=i=>(assignment.get(root[i])||0)^sign[i],bad=[],nativeChecks=0;
 for(let [a,b,s] of net.edges){nativeChecks++;if((port(a)^port(b))!==s)throw Error("witness edge")}
 for(let i=0;i<net.types.length;i++){nativeChecks++;let k=[0,1,2,3].reduce((z,j)=>z+port(4*i+j),0);if(net.types[i]==="E"&&k!==0&&k!==4)throw Error("witness E");if(net.types[i]==="B"&&k!==2)bad.push(i)}
 if(JSON.stringify(bad)!==JSON.stringify(R.upper.badB)||bad.length!==R.upper.energy)throw Error("witness mismatch");
 return {edges,visits,tableChecks,rowChecks,maxScope,nativeChecks,owners:allOwners.size};
}
function independentBound(R,ord,w,guard,cap=3000000){
 const F=R.factors,vars=R.vars,first=new Map(),last=new Map();ord.forEach((j,t)=>F[j].v.forEach(v=>{if(!first.has(v))first.set(v,t);last.set(v,t)}));
 let col=new Map(),ends=[];for(let v of vars.slice().sort((a,b)=>first.get(a)-first.get(b)||a-b)){if(first.get(v)===last.get(v))continue;let k=ends.findIndex(e=>e<=first.get(v));if(k<0)k=ends.length;ends[k]=last.get(v);col.set(v,k)}
 const G=new Map(guard),selected=new Set(vars.filter(v=>col.has(v)&&col.get(v)<w&&!G.has(v)));let Q=[],reads=0,peak=0;
 for(let j of ord){let f=F[j],V=f.v.filter(v=>selected.has(v)),c=Array(1<<V.length).fill(4);
  for(let a=0;a<f.c.length;a++){reads++;if(f.v.some((v,i)=>G.has(v)&&G.get(v)!==((a>>i)&1)))continue;let b=V.reduce((z,v,i)=>z|(((a>>f.v.indexOf(v))&1)<<i),0);c[b]=Math.min(c[b],f.c[a])}
  Q.push({v:V,c});
 }
 // Independent exact bucket elimination, not frontier state merging.
 for(let x of [...selected].sort((a,b)=>last.get(a)-last.get(b)||a-b)){let A=Q.filter(f=>f.v.includes(x));if(!A.length)continue;let V=[...new Set(A.flatMap(f=>f.v))].filter(v=>v!==x),C=[];if(V.length>22)return {status:"UNKNOWN",reads,peak,reason:"scope-cap"};peak=Math.max(peak,2**V.length);
  for(let a=0;a<2**V.length;a++){let best=4;for(let b=0;b<2;b++){let z=0;for(let f of A){if(++reads>cap)return {status:"UNKNOWN",reads,peak,reason:"audit-cap"};let k=f.v.reduce((t,v,i)=>t|((v===x?b:(a>>V.indexOf(v))&1)<<i),0);z+=f.c[k]}best=Math.min(best,z)}C.push(best)}
  Q=Q.filter(f=>!f.v.includes(x)).concat({v:V,c:C});
 }
 return {status:"BOUND",lower:Math.min(4,Q.reduce((a,f)=>a+f.c[0],0)),reads,peak};
}
function supportClosure(R,extra,cap=1500000){
 let F=R.factors.map(q=>({v:q.v,rows:q.c.map((c,i)=>c===0?i:-1).filter(i=>i>=0)})).concat(extra),reads=0,deleted=0,passes=0,edges=[];
 for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){let V=F[i].v.filter(v=>F[j].v.includes(v));if(V.length)edges.push([i,j,V])}
 function proj(row,v,V){return V.reduce((a,x,i)=>a|(((row>>v.indexOf(x))&1)<<i),0)}
 let change=true;while(change){change=false;passes++;for(let [i,j,V] of edges){for(let [a,b] of [[i,j],[j,i]]){let S=new Set();for(let r of F[b].rows){if(++reads>cap)return {status:"UNKNOWN",reads,deleted,passes};S.add(proj(r,F[b].v,V))}
 let old=F[a].rows;let q=[];for(let r of old){if(++reads>cap)return {status:"UNKNOWN",reads,deleted,passes};if(S.has(proj(r,F[a].v,V)))q.push(r)}
 if(q.length!==old.length){deleted+=old.length-q.length;change=true;F[a].rows=q}if(!q.length)return {status:"NO",reads,deleted,passes,empty:a}
 }}}
 return {status:"CLOSED",reads,deleted,passes,F};
}
function zeroFrontier(F,ord,cap=2000000){
 let first=new Map(),last=new Map();ord.forEach((j,t)=>F[j].v.forEach(v=>{if(!first.has(v))first.set(v,t);last.set(v,t)}));let vars=[...first.keys()].sort((a,b)=>a-b),bits=new Map(vars.map((v,i)=>[v,1n<<BigInt(i)])),D=new Set([0n]),live=new Set(),reads=0,peak=1;
 for(let t=0;t<ord.length;t++){let q=F[ord[t]],next=new Set(vars.filter(v=>first.get(v)<=t&&last.get(v)>t)),keep=[...next].reduce((s,v)=>s|bits.get(v),0n),common=q.v.filter(v=>live.has(v)).reduce((s,v)=>s|bits.get(v),0n),rows=q.rows.map(a=>q.v.reduce((s,v,i)=>s|(((a>>i)&1)?bits.get(v):0n),0n)),M=new Set();
 for(let x of D)for(let y of rows){if(++reads>cap)return {status:"UNKNOWN",reads,peak,steps:t};if(((x^y)&common)===0n)M.add((x|y)&keep)}
 D=M;live=next;peak=Math.max(peak,D.size);if(!D.size)return {status:"NO",reads,peak,steps:t+1};
 }
 return {status:"YES",reads,peak,steps:ord.length}; // chart existence only; not a native witness unless separately lifted
}
// Run: node audit.js compile.js benchmarks.json results.json experiment.js
const fs=require("node:fs");const comp=fs.readFileSync(process.argv[2],"utf8"),compile=Function(comp.slice(comp.indexOf("function compile("),comp.indexOf("function auditLocal("))+";return compile")();const C=JSON.parse(fs.readFileSync(process.argv[3],"utf8")).instances;const list=JSON.parse(fs.readFileSync(process.argv[4],"utf8"));const script=fs.readFileSync(process.argv[5],"utf8");const sha256=Function(script.slice(0,script.indexOf("function solveNetwork("))+";return sha256")();for(let x of list){let inst=x.dimacs?{dimacs:x.dimacs,nvars:Number(x.dimacs.split(" ")[2])}:C.find(y=>y.id===x.id);let {network}=compile(inst);if(sha256(JSON.stringify(network)+"\n")!==x.hash)throw Error("auth");let R=x.result,A=audit(network,R),bounds=[];for(let q of R.guardRuns.filter(q=>q.status==="BOUND")){let z=independentBound(R,R.order[0],q.w,q.guard);if(z.status==="BOUND"&&z.lower!==q.lower)throw Error("guard bound mismatch");bounds.push({guard:q.guard,expected:q.lower,...z})}let root=R.factors.map(q=>({v:q.v,rows:q.c.map((c,i)=>c===0?i:-1).filter(i=>i>=0)})),baseline=zeroFrontier(root,R.order[0]),cl=supportClosure(R,[]),clF=cl.F;delete cl.F;let closed=clF?zeroFrontier(clF,R.order[0]):{status:cl.status};let extra=bounds.filter(q=>q.status==="BOUND"&&q.lower>0),hybrid=null;if(x.id==="JOINT-24"&&extra.length===2){let v=extra[0].guard.map(z=>z[0]).sort((a,b)=>a-b),h=supportClosure(R,[{v,rows:[0,3]}]),hf=h.F;delete h.F;let horder=R.order[0].slice();horder.unshift(R.factors.length);hybrid={closure:h,frontier:hf?zeroFrontier(hf,horder):{status:h.status}}}console.log(JSON.stringify({id:x.id,hash:x.hash,N:x.N,audit:A,bounds,baseline,closure:cl,closed,hybrid}));}
