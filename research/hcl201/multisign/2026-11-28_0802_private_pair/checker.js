/* Run: node checker.js compile.js benchmarks.json instance-registry-v1.json */
function sha(s){
 const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let d=2;d*d<=p;d++)if(p%d===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)>>>0);K.push((Math.cbrt(p)%1*4294967296)>>>0)}}
 const n=s.length,bytes=Array.from(s,c=>{if(c.charCodeAt(0)>127)throw Error("ASCII only");return c.charCodeAt(0)});bytes.push(128);while(bytes.length%64!==56)bytes.push(0);for(let j=7;j>=0;j--)bytes.push(Math.floor(n*8/256**j)%256);
 const ro=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<bytes.length;i+=64){const w=[];for(let j=0;j<16;j++)w.push((bytes[i+4*j]<<24)|(bytes[i+4*j+1]<<16)|(bytes[i+4*j+2]<<8)|bytes[i+4*j+3]);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(ro(x,7)^ro(x,18)^(x>>>3))+w[j-7]+(ro(y,17)^ro(y,19)^(y>>>10)))|0}let [a,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t=(h+(ro(e,6)^ro(e,11)^ro(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0,u=((ro(a,2)^ro(a,13)^ro(a,22))+((a&b)^(a&c)^(b&c)))|0;[a,b,c,d,e,f,g,h]=[(t+u)|0,a,b,c,(d+t)|0,e,f,g]}[a,b,c,d,e,f,g,h].forEach((v,j)=>H[j]=(H[j]+v)>>>0)}
 return H.map(v=>v.toString(16).padStart(8,"0")).join("");
}
function analyze(G,cap=20000000){
 const t0=Date.now();let work=0;const tick=(n=1)=>{work+=n;if(work>cap)throw Error("cap")};const n=G.types.length*4,P=Array.from({length:n},(_,i)=>i),S=new Uint8Array(n);
 function find(i){let s=0;while(P[i]!==i){tick();s^=S[i];i=P[i]}return [i,s]}
 function join(a,b,s){let [u,x]=find(a),[v,y]=find(b);tick();if(u===v)return (x^y)===s; if(u>v){[u,v]=[v,u]}P[v]=u;S[v]=x^y^s;return true}
 for(const [a,b,s] of G.edges)if(!join(a,b,s))return {status:"UNSAT",reason:"equality cycle",work};
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="E")for(let j=1;j<4;j++)if(!join(4*i,4*i+j,0))return {status:"UNSAT",reason:"equality cycle",work};
 const ports=Array.from({length:n},(_,i)=>find(i));let rows=[];const seen=new Map();
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="B"){const phys=ports.slice(4*i,4*i+4),v=[...new Set(phys.map(p=>p[0]))].sort((a,b)=>a-b),ok=[];for(let w=0;w<2**v.length;w++){tick(4);if(phys.reduce((s,[r,b])=>s+(((w>>v.indexOf(r))&1)^b),0)===2)ok.push(w)}const key=JSON.stringify([v,ok]);if(seen.has(key)){seen.get(key).owners.push(i);continue}const row={v,ok,owners:[i],phys};seen.set(key,row);rows.push(row)}
 if(rows.some(r=>!r.ok.length))return {status:"UNSAT",reason:"empty local table",work};
 const rawRows=G.types.filter(t=>t==="B").length, start=rows.map(({v,ok,owners,phys})=>({v,ok,owners,phys}));
 function incidence(rs,physical=false){const map=new Map();for(const r of rs)for(const v of (physical&&r.phys?r.phys.map(x=>x[0]):r.v)){tick();map.set(v,(map.get(v)||0)+1)}return map}
 function parity(x){let a=0;while(x){a^=1;x&=x-1}return a}
 function stats(rs,physical=false){
  const inc=incidence(rs,physical),high=[...inc].filter(x=>x[1]>2).map(x=>x[0]),hi=new Set(high),vs=[...inc.keys()].sort((a,b)=>Number(hi.has(a))-Number(hi.has(b))||a-b),ix=new Map(vs.map((v,i)=>[v,i])),low=vs.length-high.length;
  const piv=new Map();let contradiction=false,eqs=0;
  for(const r of rs){if(!r.ok.length){contradiction=true;continue}for(let m=1;m<2**r.v.length;m++){const b=parity(m&r.ok[0]);let valid=true;for(const w of r.ok){tick();if(parity(m&w)!==b){valid=false;break}}if(!valid)continue;eqs++;let q=0n;for(let j=0;j<r.v.length;j++)if((m>>j)&1)q^=1n<<BigInt(ix.get(r.v[j]));let z=b;for(let j=0;j<vs.length&&q;j++){tick();if(!(q&(1n<<BigInt(j))))continue;if(piv.has(j)){const p=piv.get(j);q^=p[0];z^=p[1]}else{piv.set(j,[q,z]);q=null;break}}if(q===0n&&z)contradiction=true}}
  const highRank=[...piv.keys()].filter(j=>j>=low).length;
  return {rows:rs.length,variables:vs.length,degree1:[...inc.values()].filter(v=>v===1).length,degree2:[...inc.values()].filter(v=>v===2).length,high:high.length,highRank,h:high.length-highRank,rank:piv.size,eqs,contradiction,maxWidth:Math.max(0,...rs.map(r=>r.v.length))};
 }
 const root=stats(rows,true),rootWork=work;
 // Elimination maintains exact support; stores both input factors and reverse lift.
 const trace=[];function eliminate(maxDeg,width){
 let deleted=0;for(;;){const inc=new Map();for(let i=0;i<rows.length;i++)for(const v of rows[i].v){tick();if(!inc.has(v))inc.set(v,[]);inc.get(v).push(i)}
 let best=null;for(const [v,ids] of inc){if(ids.length>maxDeg)continue;const scope=[...new Set(ids.flatMap(i=>rows[i].v))].filter(x=>x!==v).sort((a,b)=>a-b);if(scope.length>width)continue;if(!best||scope.length<best.scope.length||scope.length===best.scope.length&&v<best.v)best={v,ids,scope}}
 if(!best)break;const {v,ids,scope}=best,inputs=ids.map(i=>rows[i]),sets=inputs.map(r=>new Set(r.ok)),ok=[],lift=[];
 for(let w=0;w<2**scope.length;w++){let chosen=-1;for(let x=0;x<2;x++){let valid=true;for(let i=0;i<inputs.length;i++){const r=inputs[i];let y=0;for(let j=0;j<r.v.length;j++){tick();y|=(r.v[j]===v?x:(w>>scope.indexOf(r.v[j]))&1)<<j}if(!sets[i].has(y)){valid=false;break}}if(valid){chosen=x;break}}if(chosen>=0){ok.push(w);lift.push(chosen)}}
 // Independent projection replay: for each pair of original assignments enumerate their joint compatibility (at most 2^(2*width+2) in general; only bounded width here).
 const oracle=new Set();for(let w=0;w<2**(scope.length+1);w++){let valid=true;for(const r of inputs){let y=0;for(let j=0;j<r.v.length;j++){tick();let k=r.v[j]===v?scope.length:scope.indexOf(r.v[j]);y+=((w>>k)&1)*2**j}if(!r.ok.includes(y)){valid=false;break}}if(valid)oracle.add(w&((1<<scope.length)-1))}
 if(oracle.size!==ok.length||ok.some(x=>!oracle.has(x)))throw Error("projection disagreement");
 const owners=[...new Set(inputs.flatMap(r=>r.owners))].sort((a,b)=>a-b);trace.push({v,scope,ok,lift,owners,input:inputs.map(r=>({v:r.v,ok:r.ok,owners:r.owners}))});deleted++;rows=rows.filter((r,i)=>!ids.includes(i));if(ok.length!==2**scope.length)rows.push({v:scope,ok,owners});if(!ok.length)break;
 }return deleted}
 const d1=eliminate(1,8),afterPrivate=stats(rows),privateWork=work;
 const d2=eliminate(2,8),afterPair=stats(rows),pairWork=work;
 // Exact residual terminal by bounded DPLL; independent proof replay by direct relation feasibility.
 const clauses=[];for(const r of rows){const ok=new Set(r.ok);for(let w=0;w<2**r.v.length;w++){tick();if(!ok.has(w))clauses.push(r.v.map((v,j)=>[v,1-((w>>j)&1)]))}}
 const allVars=[...new Set(rows.flatMap(r=>r.v))];let nodes=0;function solve(a){nodes++;for(;;){let changed=false,score=new Map(),remaining=false;for(const c of clauses){let hit=false,free=[];for(const [v,b] of c){tick();if(a.has(v)){if(a.get(v)===b){hit=true;break}}else free.push([v,b])}if(hit)continue;remaining=true;if(!free.length)return {leaf:true};if(free.length===1){a.set(...free[0]);changed=true;break}for(const [v] of free)score.set(v,(score.get(v)||0)+1)}if(changed)continue;if(!remaining)return {sat:[...a]};let v=[...score].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];const left=solve(new Map([...a,[v,0]]));if(left.sat)return left;const right=solve(new Map([...a,[v,1]]));if(right.sat)return right;return {v,left,right}}}
 let proof,status="UNKNOWN",solveWork=work,replayWork=work,witness=null;try{proof=solve(new Map());solveWork=work;if(proof.sat){let a=new Map(proof.sat);for(const v of allVars)if(!a.has(v))a.set(v,0);for(const r of trace.slice().reverse()){let w=r.scope.reduce((w,v,j)=>w|((a.get(v)||0)<<j),0);const k=r.ok.indexOf(w);if(k<0)throw Error("lift missing");a.set(r.v,r.lift[k])}const bits=ports.map(([v,b])=>(a.get(v)||0)^b);for(const [p,q,s] of G.edges){tick();if((bits[p]^bits[q])!==s)throw Error("edge witness")}for(let i=0;i<G.types.length;i++){tick();const z=bits.slice(4*i,4*i+4);if(G.types[i]==="B"?z.reduce((x,y)=>x+y,0)!==2:!z.every(x=>x===z[0]))throw Error("owner witness")}status="SAT";witness=bits.join("")}
 else{function verify(p,a){for(;;){let change=false;for(const r of rows){const alive=r.ok.filter(w=>r.v.every((v,j)=>{tick();return !a.has(v)||a.get(v)===((w>>j)&1)}));if(!alive.length)return true;for(let j=0;j<r.v.length;j++){const v=r.v[j],b=(alive[0]>>j)&1;if(!a.has(v)&&alive.every(w=>((w>>j)&1)===b)){a.set(v,b);change=true}}}if(!change)break}if(p.leaf||a.has(p.v))return p.leaf?false:verify(a.get(p.v)?p.right:p.left,a);return verify(p.left,new Map([...a,[p.v,0]]))&&verify(p.right,new Map([...a,[p.v,1]]))}if(!verify(proof,new Map()))throw Error("proof replay failed");status="UNSAT"}replayWork=work}catch(e){if(String(e).includes("cap"))status="UNKNOWN";else throw e}
 return {status,rawRows,root,afterPrivate,afterPair,d1,d2,rootWork,privateWork,pairWork,solveWork,replayWork,work,nodes,elapsedMs:Date.now()-t0,trace,proof,witness,start,rows:rows.map(r=>({v:r.v,ok:r.ok,owners:r.owners}))}
}
const fs=require('node:fs');const cs=fs.readFileSync(process.argv[2],'utf8');const compile=new Function(cs.slice(cs.indexOf('function compile'),cs.indexOf('function auditLocal'))+';return compile;')();const corpus=JSON.parse(fs.readFileSync(process.argv[3],'utf8')),reg=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));for(const id of ['JOINT-24','RANDOM-3CNF-40']){const x=corpus.instances.find(x=>x.id===id),r=reg.instances.find(x=>x.alias==='EB-'+id),g=compile(x),s=JSON.stringify(g.network)+'\n';if(sha(s)!==r.sha256||s.length*8!==r.N_bits||sha(x.dimacs)!==r.source_cnf.sha256||sha(JSON.stringify(g.source_map)+'\n')!==r.source_map_sha256)throw Error('auth');const a=analyze(g.network);console.log(id,a.status,a.root,a.afterPrivate,a.afterPair,a.work,a.nodes);fs.writeFileSync(id+'-replay.json',JSON.stringify(a)+'\n')}
