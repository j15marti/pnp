function research(ins,e,compile,sha){
 const start=Date.now(),{network:g,source_map}=compile(ins),raw=JSON.stringify(g)+"\n",map=JSON.stringify(source_map)+"\n",N=raw.length*8,dig=sha(raw),cnfSha=sha(ins.dimacs),mapSha=sha(map);
 if(e&&(dig!==e.sha256||N!==e.N_bits||cnfSha!==e.source_cnf.sha256||ins.dimacs.length*8!==e.source_cnf.N_bits||mapSha!==e.source_map_sha256))throw Error("AUTH");
 const cap=18000000,ledger={},clock=()=>Object.values(ledger).reduce((s,v)=>s+v,0);let total=0;
 function tick(k,n=1){if(total+n>cap)throw Error("global cap");total+=n;ledger[k]=(ledger[k]||0)+n}
 const range=n=>Array.from({length:n},(_,i)=>i),uniq=a=>[...new Set(a)].sort((a,b)=>a-b),cmp=(a,b)=>{for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]-b[i];return a.length-b.length},bit=(w,i)=>(w>>i)&1;
 const adj=Array.from({length:g.types.length*4},()=>[]),used=new Set(),edges=new Set();
 function edge(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 for(let [a,b,s] of g.edges){tick("nativeEdge");let k=[a>>2,b>>2].sort((a,b)=>a-b).join();if(used.has(a)||used.has(b)||a>>2===b>>2||edges.has(k)||![0,1].includes(s))throw Error("native graph");used.add(a);used.add(b);edges.add(k);edge(a,b,s)}
 if(used.size!==adj.length)throw Error("ports");for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)edge(4*i,4*i+j,0);else{} 
 let root=new Int32Array(adj.length).fill(-1),sg=new Uint8Array(adj.length);
 for(let p=0;p<root.length;p++)if(root[p]<0){root[p]=p;let q=[p];for(let j=0;j<q.length;j++)for(let [b,s] of adj[q[j]]){tick("nativeBFS");let v=q[j];if(root[b]<0){root[b]=p;sg[b]=sg[v]^s;q.push(b)}else if(root[b]!==p||sg[b]!== (sg[v]^s))throw Error("hard contradiction")}}
 // Independent parity DSU with rank, compare each original bit relation.
 let pa=Int32Array.from(range(root.length)),par=new Uint8Array(root.length),sz=new Int32Array(root.length).fill(1);
 function find(a){let s=0;while(pa[a]!==a){s^=par[a];a=pa[a];tick("DSUhops")}return[a,s]}
 function join(a,b,s){let [x,p]=find(a),[y,q]=find(b);tick("DSUjoins");if(x===y){if((p^q)!==s)throw Error("DSU inconsistency");return}if(sz[x]<sz[y])[x,y]=[y,x];pa[y]=x;par[y]=p^q^s;sz[x]+=sz[y]}
 for(let [a,b,s] of g.edges)join(a,b,s);for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0);
 for(let p=0;p<root.length;p++){let [a,s]=find(p),[b,t]=find(root[p]);tick("DSUcheck");if(a!==b||(s^t)!==sg[p])throw Error("normalization mismatch")}
 let D=new Map(),rows=[];
 for(let v=0;v<g.types.length;v++)if(g.types[v]==="B"){let p=range(4).map(j=>[root[4*v+j],sg[4*v+j]]).sort(cmp),q=p.map(([a,s])=>[a,s^1]).sort(cmp);if(JSON.stringify(p)>JSON.stringify(q)){/* compare numerically below */}let pp=p.flat(),qq=q.flat();if(cmp(pp,qq)>0)p=q;let key=JSON.stringify(p);if(D.has(key)){rows[D.get(key)].owners.push(v);continue}D.set(key,rows.length);rows.push({id:rows.length,p,v:uniq(p.map(x=>x[0])),owners:[v]})}
 const occ=new Map();for(let f of rows)for(let [v] of f.p){tick("occ");if(!occ.has(v))occ.set(v,[]);occ.get(v).push(f.id)}
 const H=[...occ].filter(([v,a])=>a.length>2).map(x=>x[0]).sort((a,b)=>a-b),hset=new Set(H),seen=new Set(),components=[];
 for(let f of rows)if(!seen.has(f.id)){let I=[f.id];seen.add(f.id);for(let j=0;j<I.length;j++)for(let [v] of rows[I[j]].p)if(!hset.has(v))for(let k of occ.get(v)){tick("regionEdges");if(!seen.has(k)){seen.add(k);I.push(k)}}I.sort((a,b)=>a-b);let all=uniq(I.flatMap(i=>rows[i].v));components.push({I,B:all.filter(v=>hset.has(v)),L:all.filter(v=>!hset.has(v))})}
 const proj=(w,a,b)=>b.reduce((z,v,i)=>{let j=a.indexOf(v);if(j<0)throw Error("projection");return z|(bit(w,j)<<i)},0);
 // Exact nonnegative min-sum bucket elimination. Store full tables for replay/lifting.
 function eliminate(F,L,kind,trace=false,K=Infinity){F=F.slice();let steps=[],max=0;for(let todo=L.slice();todo.length;){let best=null;for(let v of todo){let fs=F.filter(f=>{tick(kind+"Scan");return f.v.includes(v)}),vs=uniq(fs.flatMap(f=>f.v));if(!best||vs.length<best.vs.length||vs.length===best.vs.length&&v<best.v)best={v,fs,vs}}
 let {v,fs,vs}=best;todo=todo.filter(x=>x!==v);if(!fs.length)continue;if(vs.length>12)throw Error("width cap");max=Math.max(max,vs.length);let out=vs.filter(x=>x!==v),cost=Array(2**out.length).fill(Infinity),arg=Array(cost.length).fill(0);for(let w=0;w<2**vs.length;w++){let z=0;for(let f of fs){tick(kind+"Read");z+=f.c[proj(w,vs,f.v)]}let a=proj(w,vs,out);if(Math.min(K,z)<cost[a]){cost[a]=Math.min(K,z);arg[a]=bit(w,vs.indexOf(v))}}if(trace)steps.push({v,out,arg});F=F.filter(f=>!fs.includes(f));F.push({v:out,c:cost})}return {F,steps,max}}
 function evalF(F,B,w,kind){let e=0;for(let f of F){tick(kind);e+=f.c[proj(w,B,f.v)]}return e}
 let regional=[],demands={words:0,raw:0,canonical:0,tags:0,unsafeDrops:0,lowSolves:0,exactMaxWidth:0,compressedMaxWidth:0,positiveRows:0,cacheHits:0},origOwners=[];
 const incidenceCount=new Map();for(let c of components)for(let v of c.B)incidenceCount.set(v,(incidenceCount.get(v)||0)+1);
 for(let [id,c] of components.entries()){
  const {B,L,I}=c,owners=I.flatMap(i=>rows[i].owners).sort((a,b)=>a-b);origOwners.push(...owners);
  let Fs=I.map(i=>{let f=rows[i];return {v:f.v,c:range(2**f.v.length).map(w=>{tick("initialCost");return (f.p.reduce((s,[v,t])=>s+(bit(w,f.v.indexOf(v))^t),0)!==2?f.owners.length:0)})}});
  // Initial local forced-information and signed affine occupancy are extracted from exact zero rows.
  let ex=eliminate(Fs,L,"exact",true),C=range(2**B.length).map(w=>evalF(ex.F,B,w,"exactOut")),A=C.flatMap((v,w)=>v===0?[w]:[]);demands.exactMaxWidth=Math.max(demands.exactMaxWidth,ex.max);
  let cache=new Map(),rawSet=new Set(),tagSet=new Set(),sigWords=[],tagRepresentatives=new Map(),external=B.filter(v=>incidenceCount.get(v)>1);
  let nl=I.map(i=>rows[i].p.filter(([v])=>!hset.has(v)).length);
  for(let w=0;w<C.length;w++){
    let d=I.map(i=>{let z=2;for(let [v,s] of rows[i].p)if(hset.has(v)){tick("demandBuild");z-=bit(w,B.indexOf(v))^s}return z}),opp=d.map((v,j)=>nl[j]-v),flip=cmp(d,opp)>0,canon=flip?opp:d,k=canon.join(","),rawKey=d.join(","),tag=proj(w,B,external),tk=rawKey+"|"+tag;
    rawSet.add(rawKey);tagSet.add(tk);if(!tagRepresentatives.has(rawKey))tagRepresentatives.set(rawKey,tag);else if(tagRepresentatives.get(rawKey)!==tag)demands.unsafeDrops++;
    if(!cache.has(k)){
      demands.lowSolves++;
      let fs=I.map((i,j)=>{let f=rows[i],p=f.p.filter(([v])=>!hset.has(v)),v=uniq(p.map(x=>x[0]));return {v,c:range(2**v.length).map(z=>{tick("compressedInput");return p.reduce((s,[a,b])=>s+(bit(z,v.indexOf(a))^b),0)===canon[j]?0:Math.min(1,f.owners.length)})}});
      let y=eliminate(fs,L,"compressed",false,1),value=Math.min(1,evalF(y.F,[],0,"compressedOut"));cache.set(k,value);demands.compressedMaxWidth=Math.max(demands.compressedMaxWidth,y.max)
    }else demands.cacheHits++;
    if(cache.get(k)!==Math.min(1,C[w]))throw Error("demand mismatch");
    tick("demandCheck");sigWords.push({w,d,tag,k,flip,e:Math.min(1,C[w])})
  }
  demands.words+=C.length;demands.raw+=rawSet.size;demands.canonical+=cache.size;demands.tags+=tagSet.size;demands.positiveRows+=C.length-A.length;
  // Check exact native energy witness for EVERY boundary word by backward lifting and original row scoring.
  for(let w=0;w<C.length;w++){let a=new Map(B.map((v,i)=>[v,bit(w,i)]));for(let s of ex.steps.slice().reverse()){tick("liftSteps");let z=s.out.reduce((u,v,i)=>u|((a.get(v)??0)<<i),0);a.set(s.v,s.arg[z])}let z=0;for(let i of I){let f=rows[i];for(let owner of f.owners){tick("ownerLift");let q=0;for(let j=0;j<4;j++)q+=((a.get(root[4*owner+j])??0)^sg[4*owner+j]);z+=(q!==2)} }if(z!==C[w])throw Error("native owner lift cost")}
  regional.push({id,B,A,C,owners,I,L,external,signatures:sigWords,trace:ex.steps})
 }
 if(origOwners.length!==g.types.filter(t=>t==="B").length||new Set(origOwners).size!==origOwners.length)throw Error("owner partition");
 // Source-only chart, canonical original gauge 10 if present else first high. Complement verified on each chart.
 for(let f of regional)for(let w=0;w<f.C.length;w++){tick("complement");if(f.C[w]!==f.C[w^(f.C.length-1)])throw Error("complement")}
 let gauge=H.includes(10)?10:H[0],V=H.filter(v=>v!==gauge),at=new Map(V.map((v,i)=>[v,i])),F=regional.map(f=>{let B=f.B.filter(v=>v!==gauge),C=range(2**B.length).map(w=>f.C[f.B.reduce((z,v,i)=>z|((v===gauge?0:bit(w,B.indexOf(v)))<<i),0)]);return {id:f.id,v:B.map(v=>at.get(v)),C,a:C.flatMap((e,w)=>e===0?[w]:[])}}),n=V.length;
 const pins0=[],empty=()=>new Int8Array(n).fill(-1);
 function close(F,pins,kind,reverse=false){let a=empty();for(let [v,b] of pins){if(a[v]>=0&&a[v]!==b)return{fail:true,a};a[v]=b}let changed=true;while(changed){changed=false;for(let f of reverse?F.slice().reverse():F){let m=Array(f.v.length).fill(0),num=0;for(let w of f.a){tick(kind);if(f.v.every((v,i)=>a[v]<0||a[v]===bit(w,i))){num++;for(let i=0;i<f.v.length;i++)m[i]|=1<<bit(w,i)}}if(!num)return{fail:true,a};for(let i=0;i<f.v.length;i++)if(a[f.v[i]]<0&&m[i]!==3){a[f.v[i]]=m[i]===2?1:0;changed=true}}}return{fail:false,a}}
 const initial=close(F,[],"earlyClosure");
 // Signed incidence Gram: exact integer A^T A, local high coefficient rows (original demand differences).
 let gram=Array.from({length:n},()=>Array(n).fill(0));for(let f of rows){let v=Array(n).fill(0);for(let [x,s] of f.p)if(at.has(x))v[at.get(x)]+=s?-1:1;let ids=range(n).filter(i=>v[i]);for(let i of ids)for(let j of ids){tick("gram");gram[i][j]+=v[i]*v[j]}}
 let degree=range(n).map(i=>F.filter(f=>f.v.includes(i)).length);
 // Pair proposal scoring uses exact regional conditional minima (single factors, no joins).
 let scores=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
  let overlap=F.filter(f=>f.v.includes(i)&&f.v.includes(j)),m=[0,0,0,0];
  for(let f of overlap){let q=[Infinity,Infinity,Infinity,Infinity];for(let w=0;w<f.C.length;w++){tick("pairScore");let z=bit(w,f.v.indexOf(i))+2*bit(w,f.v.indexOf(j));q[z]=Math.min(q[z],f.C[w])}for(let z=0;z<4;z++)m[z]+=q[z]}
  for(let z=0;z<4;z++)scores.push({i,j,b:z&1,c:z>>1,e:m[z],overlap:overlap.length,rank:degree[i]+degree[j]+Math.abs(gram[i][j])})
 }
 const C0=F.map(f=>({v:f.v,a:f.a})),seedClauses=[];
 function search(fs,pins,kind,order,limit){let before=total,nodes=0;
 function rec(p){if(total-before>limit)return {status:"UNKNOWN"};nodes++;let q=close(fs,p,kind);if(q.fail)return{status:"UNSAT",tree:null};let v=order.find(v=>q.a[v]<0);if(v===undefined)return{status:"SAT",a:[...q.a]};let a=rec([...p,[v,0]]);if(a.status!=="UNSAT")return a;let b=rec([...p,[v,1]]);if(b.status!=="UNSAT")return b;return{status:"UNSAT",tree:[v,a.tree,b.tree]}}
 let q=rec(pins);return {...q,nodes,events:total-before}}
 function auditTree(fs,pins,t,kind){let d=Array(n).fill(3);for(let [v,b] of pins)d[v]&=1<<b;let nodes=0;
 function rec(d,t){nodes++;let change=true,fail=false;while(change&&!fail){change=false;for(let f of fs.slice().reverse()){let support=f.v.map(()=>0),ct=0;for(let w of f.a){tick(kind);if(f.v.every((v,i)=>d[v]&(1<<bit(w,i)))){ct++;f.v.forEach((v,i)=>support[i]|=1<<bit(w,i))}}if(!ct){fail=true;break}for(let i=0;i<f.v.length;i++){let v=f.v[i],z=d[v]&support[i];if(!z){fail=true;break}if(z!==d[v]){change=true;d[v]=z}}}}if(fail)return;if(t===null)throw Error("open proof leaf");let v=t[0];for(let b=0;b<2;b++)if(d[v]&(1<<b)){let k=d.slice();k[v]=1<<b;rec(k,t[b+1])}}
 rec(d,t);return nodes}
 let ord=range(n).sort((a,b)=>degree[b]-degree[a]||V[a]-V[b]),baseline=search(C0,[], "baseline",ord,1500000);if(baseline.status==="UNSAT")baseline.audit=auditTree(C0,[],baseline.tree,"baselineAudit");
 // Learn same-scope exclusions first, then cut/demand-ranked cross-scope probes. No reference answer used.
 function learn(name,ordered,max=220){let fs=C0.slice(),seen=new Set(),out=[],attempts=0,changed=0,begin=total,term=false;for(let s of ordered){if(attempts>=max||total-begin>1100000)break;let key=[s.i,s.j,s.b,s.c].join();if(seen.has(key))continue;seen.add(key);attempts++;let pins=[[s.i,s.b],[s.j,s.c]],q=close(fs,pins,name+"Probe");if(!q.fail)continue;let t=close(fs,pins,name+"Verify",true);if(!t.fail)throw Error("bad pair");let a=range(4).filter(w=>w!==(s.b+2*s.c));out.push({v:[s.i,s.j],a,pins,energy:s.e});fs.push({v:[s.i,s.j],a});changed++;if(close(fs,[],name+"Reclose").fail){if(!close(fs,[],name+"Recheck",true).fail)throw Error("bad closure");term=true;break}}
 let q=term?{status:"UNSAT",tree:null,nodes:1,events:0}:search(fs,[],name+"Search",ord,1500000);if(q.status==="UNSAT")q.audit=auditTree(fs,[],q.tree,name+"Audit");
 return {attempts,admissions:out.length,learn:out,terminal:q,events:total-begin}}
 let source=learn("source",scores),demand=learn("demand",scores.slice().sort((a,b)=>Number(b.e>0)-Number(a.e>0)||b.rank-a.rank||b.overlap-a.overlap||a.i-b.i||a.j-b.j||a.b-b.b||a.c-b.c));
 // Exact necessary affine equations on each surviving region; measure rank and consistency under learned binary relations.
 function affine(fs,pins,kind){let basis=new Map(),eq=[],bad=false;function ins(x,b){while(x){tick(kind);let p=x&-x;if(!basis.has(p)){basis.set(p,[x,b]);return}let q=basis.get(p);x^=q[0];b^=q[1]}if(b)bad=true}
 for(let [v,b] of pins)ins(1n<<BigInt(v),b);
 for(let f of fs){if(!f.a.length){bad=true;continue}for(let mask=1;mask<2**f.v.length;mask++){let rhs=null,ok=true;for(let w of f.a){tick(kind);let z=mask&w,p=0;while(z){z&=z-1;p^=1}if(rhs===null)rhs=p;else if(p!==rhs){ok=false;break}}if(ok){let x=0n;for(let i=0;i<f.v.length;i++)if(bit(mask,i))x|=1n<<BigInt(f.v[i]);ins(x,rhs);eq.push([f.v.filter((_,i)=>bit(mask,i)),rhs])}}}
 return {rank:basis.size,bad,eq}}
 let aff0=affine(C0,[],"affineRoot"),aff1=affine([...C0,...demand.learn],[],"affineHybrid");
 // Five fixed guards on four shared bits (prefix partition), with independent occupancy, affine,
 // binary projection, bounded separator elimination, and proof DAG. Last lane checked.
 let gv=ord.slice(0,Math.min(4,n)),guards=[];for(let j=0;j<gv.length;j++)guards.push(gv.slice(0,j+1).map((v,i)=>[v,i===j?0:1]));guards.push(gv.map(v=>[v,1]));let counts=[];for(let m=1;m<(1<<guards.length);m++){let k=0;for(let w=0;w<2**gv.length;w++)if(guards.every((p,i)=>!(m&(1<<i))||p.every(([v,b])=>bit(w,gv.indexOf(v))===b)))k++;counts.push(k)}
 let guardResults=[];for(let p of guards){let o=close(C0,p,"guardOcc"),a=affine(C0,p,"guardAffine"),bin=[];for(let f of C0)for(let i=0;i<f.v.length;i++)for(let j=i+1;j<f.v.length;j++){let words=new Set();for(let w of f.a){tick("guardBinary");words.add(bit(w,i)+2*bit(w,j))}if(words.size<4)bin.push({v:[f.v[i],f.v[j]],a:[...words]})}let b=close(bin,p,"guardBinaryClosure"),sep="UNKNOWN";try{let fs=F.map(f=>({v:f.v,c:f.C.map(x=>Math.min(1,x))}));for(let [v,b] of p)fs.push({v:[v],c:b?[1,0]:[0,1]});let q=eliminate(fs,range(n),"guardSeparator",false,1);sep=evalF(q.F,[],0,"guardSepOut")>0?"UNSAT":"SAT"}catch(e){if(String(e).includes("global cap"))throw e;if(!String(e).includes("width cap"))throw e}
 let t=search(C0,p,"guardDAG",ord,400000);if(t.status==="UNSAT")t.audit=auditTree(C0,p,t.tree,"guardDAGAudit");guardResults.push({p:p.map(([v,b])=>[V[v],b]),occ:o.fail,affine:a.bad,binary:b.fail,separator:sep,dag:t})}
 // Source companion CNF checked directly; this is separate from native source-only discovery.
 let cn=ins.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),cnf={};
 for(let mode of [0,1,2]){let A=Array(ins.nvars).fill(1),log=[],ties=0,begin=total;function score(){let u=0,r=0;for(let c of cn){let k=0,s=0;for(let l of c){tick("cnfFeedback");let v=A[Math.abs(l)-1],t=l>0?v:v-1;k+=t*t;s+=t}u+=k===0;r+=k>0&&s%3===0}return[u,r]}
 let q=score();if(mode)for(let step=0;step<ins.nvars;step++){let cand=[];for(let j=0;j<A.length;j++){A[j]^=1;let s=score();A[j]^=1;if(s[0]<q[0])cand.push({j,s})}if(!cand.length)break;let a=cand.slice().sort((a,b)=>a.s[0]-b.s[0]||a.j-b.j)[0],b=cand.slice().sort((a,b)=>a.s[0]-b.s[0]||a.s[1]-b.s[1]||a.j-b.j)[0],c=mode===2?b:a;if(a.j!==b.j&&mode===2)ties++;A[c.j]^=1;q=c.s;log.push([c.j+1,...q])}cnf[mode]={remaining:q[0],residueZero:q[1],ties,log,events:total-begin}}
 // Deterministic pseudorandom local search as advisory lane, exact original clause scores.
 let state=12345,rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296},best=Infinity,stochastic=null;for(let rep=0;rep<12;rep++){let a=range(n).map(()=>Number(rand()<.5)),z=0;for(let f of F){tick("stochastic");z+=f.C[f.v.reduce((w,v,i)=>w|(a[v]<<i),0)]}if(z<best){best=z;stochastic=a}}
 let satLift=null;if(baseline.status==="SAT"){let a=new Map(V.map((v,i)=>[v,baseline.a[i]]));a.set(gauge,0);for(let f of regional){for(let s of f.trace.slice().reverse()){let w=s.out.reduce((z,v,i)=>z|((a.get(v)??0)<<i),0);a.set(s.v,s.arg[w])}}let value=p=>(a.get(root[p])??0)^sg[p];for(let [p,q,s] of g.edges){tick("satLift");if((value(p)^value(q))!==s)throw Error("SAT edge")}for(let i=0;i<g.types.length;i++){tick("satLift");let z=range(4).map(j=>value(4*i+j));if(g.types[i]==="E"?!z.every(v=>v===z[0]):z.reduce((a,b)=>a+b)!==2)throw Error("SAT vertex")}satLift={carriers:[...a],ports:root.length}}
 // canonical peer regional signature (ungauged exact zero supports) and source maps.
 let peerRegions=regional.map(f=>[f.B,f.A,f.owners]),peerRegionHash=sha(JSON.stringify(peerRegions)+"\n");
 return {dig,N,cnfSha,mapSha,H,V,gauge,physicalRows:rows.length,components:regional.length,early:{forced:[...initial.a].filter(x=>x>=0).length,fail:initial.fail},demands,regional,peerRegionHash,rootMap:rows.map(f=>({p:f.p,owners:f.owners})),baseline,source,demand,aff0,aff1,gram,guards:guardResults,guardCoverage:{vars:gv.map(i=>V[i]),counts},cnf,stochastic:{best,assignment:stochastic},satLift,ledger,total,cap,elapsed:Date.now()-start,original_ids:{vertices:[0,g.types.length-1],ports:[0,root.length-1],edges:[0,g.edges.length-1]}};
}
if(typeof module!=="undefined")module.exports={research};
