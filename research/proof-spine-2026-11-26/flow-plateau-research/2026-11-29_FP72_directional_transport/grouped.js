// Run node pilot.js /path/to/pinned/benchmarks.json
const fs=require("node:fs");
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
function sha256(s){const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];let n=s.length,len=Math.ceil((n+9)/64)*64,w=new Int32Array(64);let rr=(x,k)=>(x>>>k)|(x<<(32-k));for(let o=0;o<len;o+=64){for(let j=0;j<16;j++){let v=0;for(let k=0;k<4;k++){let i=o+j*4+k,b=i<n?s.charCodeAt(i):i===n?128:i>=len-4?((n*8)>>>((len-1-i)*8))&255:0;v=(v<<8)|b}w[j]=v}for(let j=16;j<64;j++){let a=w[j-15],b=w[j-2];w[j]=(w[j-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[j-7]+(rr(b,17)^rr(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0;let u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}H=H.map((v,i)=>(v+[a,b,c,d,e,f,g,h][i])|0)}return H.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("")}
function pilot(net){
 const n=net.types.length*4,P=new Int32Array(n),X=new Uint8Array(n);for(let i=0;i<n;i++)P[i]=i;
 function find(i){if(P[i]!==i){const p=P[i];P[i]=find(p);X[i]^=X[p]}return P[i]}
 function join(a,b,s){let u=find(a),v=find(b),d=X[a]^X[b]^s;if(u===v){if(d)throw Error("hard contradiction");return}if(u>v){P[u]=v;X[u]=d}else{P[v]=u;X[v]=d}}
 for(const [a,b,s] of net.edges)join(a,b,s);for(let i=0;i<net.types.length;i++)if(net.types[i]==="E")for(let k=1;k<4;k++)join(4*i,4*i+k,0);
 let roots=new Int32Array(n);for(let i=0;i<n;i++)roots[i]=find(i);
 let factors=[],vars=new Set();for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){let ports=[0,1,2,3].map(k=>4*i+k),scope=[...new Set(ports.map(p=>roots[p]))].sort((a,b)=>a-b);scope.forEach(v=>vars.add(v));let cost=Array.from({length:1<<scope.length},(_,a)=>Number(ports.reduce((s,p)=>s+(((a>>scope.indexOf(roots[p]))&1)^X[p]),0)!==2));factors.push({scope,cost,owner:i})}
 let vs=[...vars].sort((a,b)=>a-b),incident=new Map(vs.map(v=>[v,[]]));factors.forEach((f,i)=>f.scope.forEach(v=>incident.get(v).push(i)));
 let x=new Uint8Array(n),reads=0;function c(f,x){reads++;let t=0;f.scope.forEach((v,i)=>t|=x[v]<<i);return f.cost[t]}
 let energy=()=>factors.reduce((s,f)=>s+c(f,x),0);
 let U=energy(),start=U,moves=[];for(let it=0;it<net.types.length;it++){let best=0,vbest=-1;for(let v of vs){let a=incident.get(v).reduce((s,i)=>s+c(factors[i],x),0);x[v]^=1;let b=incident.get(v).reduce((s,i)=>s+c(factors[i],x),0);x[v]^=1;if(a-b>best){best=a-b;vbest=v}}if(!best)break;x[vbest]^=1;U-=best;moves.push(vbest)}
 if(energy()!==U)throw Error("delta");let initialReads=reads;
 function verify(x){let bits=Uint8Array.from(roots,(r,p)=>x[r]^X[p]),e=0;for(let [a,b,s] of net.edges)if((bits[a]^bits[b])!==s)throw Error("edge");for(let i=0;i<net.types.length;i++){let a=bits.slice(i*4,i*4+4);if(net.types[i]==="E"){if(!a.every(v=>v===a[0]))throw Error("E")}else e+=Number(a.reduce((s,v)=>s+v,0)!==2)}return e}
 if(verify(x)!==U)throw Error("witness");let witness=vs.filter(v=>x[v]);
 let bad=factors.filter(f=>c(f,x)>0);let pool=vs.slice().sort((a,b)=>{let score=v=>bad.reduce((s,f)=>s+Number(f.scope.includes(v)),0)*100000+incident.get(v).length;return score(b)-score(a)||a-b});
 let I=pool.slice(0,Math.min(6,pool.length)),J=pool.slice(I.length,I.length+5),free=new Set([...I,...J]);
 let active=factors.filter(f=>f.scope.some(v=>free.has(v))),fixed=factors.filter(f=>!f.scope.some(v=>free.has(v))).reduce((s,f)=>s+c(f,x),0);
 const table=active.map(f=>{let ii=f.scope.filter(v=>I.includes(v)),jj=f.scope.filter(v=>J.includes(v));let rows=Array.from({length:1<<jj.length},(_,b)=>Array.from({length:1<<ii.length},(_,a)=>{let idx=0;f.scope.forEach((v,k)=>{let z=ii.indexOf(v),w=jj.indexOf(v);idx|=(z>=0?(a>>z)&1:w>=0?(b>>w)&1:x[v])<<k});return f.cost[idx]}));return {ii:ii.map(v=>I.indexOf(v)),jj:jj.map(v=>J.indexOf(v)),rows,owner:f.owner}});
 function proj(z,inds){return inds.reduce((s,k,i)=>s|(((z>>k)&1)<<i),0)}
 let baseReads=0;function exact(b){let value=Infinity,arg=-1;for(let a=0;a<(1<<I.length);a++){let v=fixed;for(let t of table){v+=t.rows[proj(b,t.jj)][proj(a,t.ii)];baseReads++}if(v<value){value=v;arg=a}}return {value,arg}}
 let exacts=Array.from({length:1<<J.length},(_,b)=>exact(b));let baseline=baseReads;
 // Directional differences grouped by identical interior scope, to retain cancellation.
 let groups=new Map();for(let t of table){let key=t.ii.join(",");if(!groups.has(key))groups.set(key,{ii:t.ii,ts:[]});groups.get(key).ts.push(t)}
 let osc=J.map((v,k)=>table.reduce((s,t)=>{let j=t.jj.indexOf(k);if(j<0)return s;let d=0;for(let b=0;b<t.rows.length;b++)for(let a=0;a<t.rows[b].length;a++)d=Math.max(d,Math.abs(t.rows[b][a]-t.rows[b^(1<<j)][a]));return s+d},0));
 function arm(directional){let known=[],out=[],scans=0,evals=0,trans=0,query=0;for(let b=0;b<exacts.length;b++){let lo=0,hi=Infinity,arg=-1;for(let p of known){let dist=osc.reduce((s,w,k)=>s+(((b^p.b)>>k)&1)*w,0);let lower=p.value-dist;if(directional){let delta=0;for(let g of groups.values()){let mn=Infinity;for(let a=0;a<(1<<g.ii.length);a++){let d=0;for(let t of g.ts){d+=t.rows[proj(b,t.jj)][a]-t.rows[proj(p.b,t.jj)][a];scans+=2}mn=Math.min(mn,d)}delta+=mn}lower=p.value+delta}lo=Math.max(lo,lower);let ub=fixed;for(let t of table){ub+=t.rows[proj(b,t.jj)][proj(p.arg,t.ii)];scans++}if(ub<hi){hi=ub;arg=p.arg}}
 if(lo===hi){trans++;out.push({b,value:lo,arg,transport:true});known.push({b,value:lo,arg})}else{query++;let q0=baseReads,t=exact(b);evals+=baseReads-q0;out.push({b,...t,transport:false,lo,hi:Number.isFinite(hi)?hi:null});known.push({b,...t})}if(out[b].value!==exacts[b].value)throw Error("transport mismatch")}
 return {queries:query,transport:trans,exactReads:evals,transportReads:scans,results:out}}
 let sym=arm(false),dir=arm(true);
 let min=Math.min(...exacts.map(q=>q.value)),bestB=exacts.findIndex(q=>q.value===min),bestA=exacts[bestB].arg;I.forEach((v,i)=>x[v]=(bestA>>i)&1);J.forEach((v,i)=>x[v]=(bestB>>i)&1);if(verify(x)!==min)throw Error("region witness");

 // Matched grouped baseline and sparse directional arms. Grouping paid once for each arm.
 let gReads=0, gEntries=0;
 const gg=[...groups.values()].map(g=>{
   const bj=[...new Set(g.ts.flatMap(t=>t.jj))].sort((a,b)=>a-b);
   const vals=Array.from({length:1<<bj.length},(_,b)=>Array.from({length:1<<g.ii.length},(_,a)=>{
     let full=bj.reduce((s,k,i)=>s|(((b>>i)&1)<<k),0);let v=0;
     for(const t of g.ts){v+=t.rows[proj(full,t.jj)][a];gReads++}gEntries++;return v;
   }));
   return {ii:g.ii,bj,vals};
 });
 let groupBaselineReads=0;
 function gx(b){let best=Infinity,arg=-1;for(let a=0;a<(1<<I.length);a++){let z=fixed;for(const g of gg){z+=g.vals[proj(b,g.bj)][proj(a,g.ii)];groupBaselineReads++}if(z<best){best=z;arg=a}}return {value:best,arg}}
 let grouped=Array.from({length:exacts.length},(_,b)=>gx(b));if(grouped.some((g,i)=>g.value!==exacts[i].value))throw Error("group mismatch");let gb=groupBaselineReads;
 function sparseArm(limit){let known=[],results=[],deltaReads=0,upperReads=0,skip=0,exactReads=0,queries=0,transport=0,comparisons=0;for(let b=0;b<exacts.length;b++){
   let lo=0,hi=Infinity,arg=-1;let anchors=known.slice().sort((a,c)=>{
     const d=p=>osc.reduce((s,w,i)=>s+(((b^p.b)>>i)&1)*w,0);return d(a)-d(c)||a.b-c.b
   }).slice(0,limit);for(const p of anchors){comparisons++;let delta=0,ub=p.value;
     for(const g of gg){let i=proj(b,g.bj),j=proj(p.b,g.bj);if(i===j){skip++;continue}let a=g.vals[i],z=g.vals[j],mn=Infinity;for(let k=0;k<a.length;k++){mn=Math.min(mn,a[k]-z[k]);deltaReads+=2}delta+=mn;let k=proj(p.arg,g.ii);ub+=a[k]-z[k];upperReads+=2}
     lo=Math.max(lo,p.value+delta);if(ub<hi){hi=ub;arg=p.arg}if(lo===hi)break;
   }if(lo===hi){transport++;results.push({b,value:lo,arg,transport:true})}else{queries++;let old=groupBaselineReads;let q=gx(b);exactReads+=groupBaselineReads-old;results.push({b,...q,transport:false,lo,hi:Number.isFinite(hi)?hi:null})}
   let q=results[b];if(q.value!==exacts[b].value)throw Error("sparse mismatch");known.push(q)
 }return {limit,queries,transport,deltaReads,upperReads,skip,exactReads,comparisons,results}}
 let sparse=[1,2,4,32].map(sparseArm);
 // Verify every transported witness directly in the native network under the exact fixed guard.
 let checkCount=0;for(const arm of sparse)for(const q of arm.results)if(q.transport){let y=x.slice();I.forEach((v,i)=>y[v]=(q.arg>>i)&1);J.forEach((v,i)=>y[v]=(q.b>>i)&1);if(verify(y)!==q.value)throw Error("physical transport");checkCount++}

 return {groupedTransport:{groupCount:gg.length,gReads,gEntries,groupedBaselineReads:gb,sparse,checkCount,physicalConstraintChecks:checkCount*(net.edges.length+net.types.length)},ports:n,carrierCount:vs.length,balanceCount:factors.length,start,U,moves,localReads:initialReads,initialWitnessOnes:witness,region:{I,J,activeOwners:active.map(f=>f.owner),fixed,guardOnes:witness.filter(v=>!free.has(v)),guardZeros:vs.filter(v=>!free.has(v)&&!witness.includes(v)),osc,baselineReads:baseline,exacts,symmetric:sym,directional:dir,minimum:min,bestB,bestA},upper:min,finalWitnessOnes:vs.filter(v=>x[v]),physicalCheck:true}
}
const corpus=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));for(const id of ["JOINT-24","RANDOM-3CNF-40","SAT-control","UNSAT-control"]){const inst=corpus.instances.find(x=>x.id===id)||(id==="SAT-control"?{nvars:3,dimacs:"p cnf 3 1\n1 2 3 0\n"}:{nvars:1,dimacs:"p cnf 1 2\n1 0\n-1 0\n"});let net=compile(inst).network,raw=JSON.stringify(net)+"\n";console.log(JSON.stringify({id,hash:sha256(raw),N:raw.length*8,cnfHash:sha256(inst.dimacs),...pilot(net)}))}
