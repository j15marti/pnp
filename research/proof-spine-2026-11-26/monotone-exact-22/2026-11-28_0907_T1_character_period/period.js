// node period.js compile.js benchmarks.json registry.json prior-run.js
function parity(x){let p=0;while(x){p^=1;x&=x-1n}return p}
function basis(rows){const B=new Map();for(let r of rows){while(r){let k=r.toString(2).length-1;if(B.has(k))r^=B.get(k);else{B.set(k,r);break}}}return [...B.values()]}
function chars(A,L,a){ // integer demand vector A*x, x_j=a_j xor <L_j,z>
 const W=new Map();let adds=0;for(let i=0;i<A.length;i++)for(let j=0;j<L.length;j++){let v=A[i][j];if(!v||!L[j])continue;let k=L[j].toString();if(!W.has(k))W.set(k,Array(A.length).fill(0));W.get(k)[i]+=v*(a[j]?-1:1);adds++}
 let active=[...W].filter(([k,v])=>v.some(Boolean)).map(([k])=>BigInt(k));return {B:basis(active),adds,active:active.length}}
function demand(A,x){return A.map(row=>row.reduce((s,v,j)=>s+v*x[j],0)).join(",")}
function chart(L,a,z){return L.map((r,j)=>parity(r&BigInt(z))^a[j])}
function audit(A,L,a,t,ct){let {B,adds,active}=chars(A,L,a);ct.adds+=adds;const F=new Map(),rev=new Map();let dset=new Set(),tagset=new Set();for(let z=0;z<2**t;z++){let x=chart(L,a,z),d=demand(A,x),key=B.map(r=>parity(r&BigInt(z))).join(""),tag=x.join("");ct.words++;if(F.has(key)&&F.get(key)!==d)throw Error("nonconstant fiber");F.set(key,d);dset.add(d);tagset.add(tag);rev.set(z,d)}
 // independently enumerate all translations; compare EXACT periods (not just sampled).
 let periods=0;for(let h=0;h<2**t;h++){let pred=B.every(r=>!parity(r&BigInt(h))),actual=true;for(let z=0;z<2**t;z++){ct.periodChecks++;if(rev.get(z)!==rev.get(z^h)){actual=false;break}}if(pred!==actual)throw Error("period mismatch");periods+=Number(actual)}
 return {t,rank:B.length,active,classes:F.size,distinctDemands:dset.size,tags:tagset.size,periods,frequencies:B.map(String)}
}
function studyPeriods(G,data){const n=G.types.length*4,adj=Array.from({length:n},()=>[]);function arc(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}for(let [a,b,s] of G.edges)arc(a,b,s);for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)arc(4*v,4*v+j,0);
 let r=Array(n).fill(-1),p=Array(n).fill(0),ct={arcs:0,adds:0,words:0,periodChecks:0,tagChecks:0};for(let i=0;i<n;i++)if(r[i]<0){r[i]=i;let Q=[i];for(let u of Q)for(let [v,s] of adj[u]){ct.arcs++;if(r[v]<0){r[v]=i;p[v]=p[u]^s;Q.push(v)}else if(p[v]!== (p[u]^s))throw Error("transport")}}
 let records=[],rootRank=0,rootDim=0,guarded=0,improved=0,baseClasses=0,newClasses=0,rankLoss=0,tagChecks=0;
 for(let R of data.results){let b=R.B.length,O=R.owners.map(a=>a[0]),A=O.map(v=>R.B.map(x=>{let a=0;for(let j=0;j<4;j++)if(r[4*v+j]===x)a+=p[4*v+j]?-1:1;return a}));let L=R.B.map((_,j)=>1n<<BigInt(j)),a=R.B.map(()=>0),root=audit(A,L,a,b,ct);rootRank+=root.rank;rootDim+=b;
 // Enumerate each simple pair equality/complement guard, with exact original-port semantics.
 // Only admission is rank decrease beyond the dimension lost to the guard. Guard is a test, never a forced fact.
 let best=null;for(let i=0;i<b;i++)for(let j=i+1;j<b;j++)for(let s=0;s<2;s++){let next=0,LL=R.B.map((_,v)=>v===j?0n:1n<<BigInt(next++));LL[j]=LL[i];let aa=R.B.map((_,v)=>v===j?s:0),ch=chars(A,LL,aa);ct.adds+=ch.adds;guarded++;let loss=b-1-ch.B.length;if(loss>0){improved++;if(!best||loss>best.loss)best={i,j,s,loss,LL,aa}}}
 if(best){const z=audit(A,best.LL,best.aa,b-1,ct);let known=new Set(R.W),status=new Map();for(let t=0;t<2**(b-1);t++){let x=chart(best.LL,best.aa,t),w=x.reduce((a,v,j)=>a+v*2**j,0),key=z.frequencies.map(r=>parity(BigInt(r)&BigInt(t))).join(""),ok=known.has(w);ct.tagChecks++;if(status.has(key)&&status.get(key)!==ok)throw Error("local feasibility not constant");status.set(key,ok)}baseClasses+=2**(b-1);newClasses+=z.classes;rankLoss+=best.loss;records.push({owners:O,boundary:R.B,root,A,guard:[R.B[best.i],R.B[best.j],best.s],loss:best.loss,guarded:z,feasibleClasses:[...status.values()].filter(Boolean).length})}
 }
 return {rootRank,rootDim,guarded,improved,baseClasses,newClasses,rankLoss,regionsWithGain:records.length,ct,records}}
function controls(){let ct={adds:0,words:0,periodChecks:0},tests=[];let seed=20261128;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 for(let q=0;q<128;q++){let t=3+q%4,b=t+4;let L=Array.from({length:b},(_,j)=>j<t?1n<<BigInt(j):BigInt(1+rnd(2**t-1))),a=L.map(()=>rnd(2)),A=Array.from({length:3},()=>L.map(()=>rnd(5)-2));tests.push(audit(A,L,a,t,ct))}
 // All physical demand columns active, but pairwise opposite linked coordinates cancel exactly.
 let t=8,L=Array.from({length:16},(_,j)=>1n<<BigInt(j%8)),a=Array.from({length:16},(_,j)=>j>=8?1:0),A=Array.from({length:8},(_,i)=>L.map((_,j)=>Number(j%8===i)));
 let cancellation=audit(A,L,a,t,ct);let changed=a.slice();changed[8]=0;let ablation=audit(A,L,changed,t,ct);
 // exact target tag test: tag is the full parameter, so the 256 tags MUST remain distinct.
 let yes=0,no=0;for(let z=0;z<256;z++){if(demand(A,chart(L,a,z))===Array(8).fill(1).join(","))yes++;if(demand(A,chart(L,changed,z))!==Array(8).fill(1).join(","))no++}
 return {tests:tests.length,ct,cancellation,ablation,yes,no}}
function execute(files,sha){const [c,corpusText,registryText,prior]=files,compile=new Function(c.slice(c.indexOf("function compile"),c.indexOf("function auditLocal"))+";return compile")(),study=new Function(prior.slice(prior.indexOf("const study="),prior.indexOf("const enc="))+";return study")(),corpus=JSON.parse(corpusText),registry=JSON.parse(registryText),enc=x=>JSON.stringify(x)+"\n";
 let out=[];for(let id of ["JOINT-24","RANDOM-3CNF-40","SAT-3"]){let x=id==="SAT-3"?{nvars:3,dimacs:"p cnf 3 1\n1 2 3 0\n"}:corpus.instances.find(x=>x.id===id),reg=registry.instances.find(x=>x.alias==="EB-"+id),G=compile(x),s=enc(G.network),digest=sha(s),cnf=sha(x.dimacs),map=sha(enc(G.source_map));if(reg&&(digest!==reg.sha256||s.length*8!==reg.N_bits||cnf!==reg.source_cnf.sha256||map!==reg.source_map_sha256))throw Error("auth");let ct=Object.fromEntries(["transport","rows","closure","spectral","calls","match","graphNodes","graphEdges","dualCheck","primalCheck","lift","direct","join","replay"].map(k=>[k,0]));let start=Date.now(),data=study(G.network,ct),result=studyPeriods(G.network,data);out.push({id,digest,cnf,map,N:s.length*8,vertices:G.network.types.length,edges:G.network.edges.length,priorStudy:{status:data.status,forced:data.forced,regions:data.comps,nodes:data.nodes,ct},ms:Date.now()-start,result})}return {out,controls:controls()}}
if(require.main===module){const fs=require("node:fs"),crypto=require("node:crypto");console.log(JSON.stringify(execute(process.argv.slice(2).map(p=>fs.readFileSync(p,"utf8")),s=>crypto.createHash("sha256").update(s).digest("hex"))))}
