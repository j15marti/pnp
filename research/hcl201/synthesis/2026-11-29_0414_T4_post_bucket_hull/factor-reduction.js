
// Node: node pilot.js compile.js benchmarks.json instance-registry-v1.json
function sha(s){
 const K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let q=2;q*q<=p;q++)if(p%q===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)>>>0);K.push((Math.cbrt(p)%1*4294967296)>>>0)}}
 const rr=(x,n)=>(x>>>n)|(x<<(32-n)),w=new Uint32Array(64),len=s.length,sz=Math.ceil((len+9)/64)*64;
 const b=new Uint8Array(sz);for(let i=0;i<len;i++){if(s.charCodeAt(i)>127)throw Error("nonASCII");b[i]=s.charCodeAt(i)}b[len]=128;const dv=new DataView(b.buffer);dv.setUint32(sz-8,Math.floor(len*8/4294967296));dv.setUint32(sz-4,(len*8)>>>0);
 for(let o=0;o<sz;o+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(o+4*i);for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i-7]+(rr(y,17)^rr(y,19)^(y>>>10)))>>>0}let [a,c,d,e,f,g,h,j]=H;for(let i=0;i<64;i++){let t=(j+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&h))+K[i]+w[i])>>>0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))>>>0;[a,c,d,e,f,g,h,j]=[(t+u)>>>0,a,c,d,(e+t)>>>0,f,g,h]}[a,c,d,e,f,g,h,j].forEach((v,i)=>H[i]=(H[i]+v)>>>0)}
 return H.map(v=>v.toString(16).padStart(8,"0")).join("");
}
if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"||sha("")!=="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855")throw Error("sha");
const uniq=a=>Array.from(new Set(a)).sort((a,b)=>a-b);
function run(net){
 const start=Date.now(),C={edges:0,scopeInspects:0,wordTests:0,verifyWordTests:0,closureRows:0,anfOps:0,geXors:0,searchRows:0,replayRows:0,searchNodes:0,replayNodes:0},P=net.types.length*4,par=Array.from({length:P},(_,i)=>i),sg=new Uint8Array(P);
 function find(i){let j=i,s=0;while(par[j]!==j){s^=sg[j];j=par[j]}return [j,s]}
 function join(i,j,s){let [a,b]=find(i),[c,d]=find(j);if(a===c){if((b^d)!==s)throw Error("DSU contradiction");return}if(a>c){[a,c]=[c,a];[b,d]=[d,b]}par[c]=a;sg[c]=b^d^s}
 for(const [a,b,s] of net.edges){join(a,b,s);C.edges++}
 net.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0)});
 const port=par.map((_,i)=>find(i)),carriers=uniq(port.map(x=>x[0]));let F=[];
 function local(word,scope,U){let t=0;scope.forEach((v,i)=>t|=((word>>U.indexOf(v))&1)<<i);return t}
 for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){const a=port.slice(4*i,4*i+4),s=uniq(a.map(x=>x[0])),r=[];for(let w=0;w<2**s.length;w++)if(a.reduce((z,[v,p])=>z+(((w>>s.indexOf(v))&1)^p),0)===2)r.push(w);F.push({s,r,o:[i]})}
 const initial={carriers:carriers.length,factors:F.length,rows:F.reduce((s,f)=>s+f.r.length,0)};
 // Sound unary GAC, exact support rows. Deductions used only if domain closure is complete.
 function gac(A,seed={},meter="closureRows"){let d=new Map();for(const f of A)for(const v of f.s)d.set(v,3);for(const [v,b] of Object.entries(seed))d.set(+v,1<<b);let change=true;while(change){change=false;for(const f of A){const m=f.s.map(()=>0);let hit=false;for(const w of f.r){C[meter]++;if(!f.s.every((v,i)=>(d.get(v)&(1<<((w>>i)&1)))!==0))continue;hit=true;f.s.forEach((v,i)=>m[i]|=1<<((w>>i)&1))}if(!hit)return null;for(let i=0;i<f.s.length;i++){const v=f.s[i],z=d.get(v)&m[i];if(z!==d.get(v)){d.set(v,z);change=true}}}}return d}
 const root=gac(F);if(!root)return {initial,terminal:"UNSAT at root GAC",C};
 const early=[...root].filter(([v,d])=>d!==3);if(early.length)throw Error("unexpected forced roots; retain explicit guard");
 // Complete buckets: deterministic minimum union width, independently replay via explicit join of allowed rows.
 const trace=[];while(true){const map=new Map();F.forEach((f,i)=>f.s.forEach(v=>{if(!map.has(v))map.set(v,[]);map.get(v).push(i)}));let best=null;for(const [v,I] of map){C.scopeInspects++;const U=uniq(I.flatMap(i=>F[i].s));if(U.length<=8&&(!best||U.length<best.U.length||(U.length===best.U.length&&v<best.v)))best={v,I,U}}
 if(!best)break;const {v,I,U}=best,A=I.map(i=>F[i]),s=U.filter(w=>w!==v),R=new Set(),lift={};const sets=A.map(f=>new Set(f.r));
 for(let w=0;w<2**U.length;w++){C.wordTests++;if(A.every((f,i)=>sets[i].has(local(w,f.s,U)))){const y=local(w,s,U);R.add(y);lift[y]=(w>>U.indexOf(v))&1}}
 // independent checker: project each boundary word and explicitly test both possible values of v.
 const r=[...R].sort((a,b)=>a-b);for(let y=0;y<2**s.length;y++){let ok=false;for(let b=0;b<2;b++){C.verifyWordTests++;const bits=new Map(s.map((z,i)=>[z,(y>>i)&1]));bits.set(v,b);if(A.every(f=>f.r.includes(f.s.reduce((z,u,i)=>z|(bits.get(u)<<i),0))))ok=true}if(ok!==R.has(y))throw Error("projection mismatch")}
 const o=uniq(A.flatMap(f=>f.o));trace.push({v,s,r,lift,o});const S=new Set(I);F=F.filter((_,i)=>!S.has(i));if(!r.length)return {initial,terminal:"UNSAT bucket",traceHash:sha(JSON.stringify(trace)),C};if(r.length<2**s.length)F.push({s,r,o});}
 const V=uniq(F.flatMap(f=>f.s));const gauge=V[0]; // global complement symmetry verified directly on every projected table.
 for(const f of F){const mask=(1<<f.s.length)-1;if(f.r.some(w=>!f.r.includes(w^mask)))throw Error("gauge symmetry")}
 function rankInsert(B,a){while(a){const p=a.toString(2).length-1;if(B.has(p)){a^=B.get(p);C.geXors++}else{B.set(p,a);return true}}return false}
 function hull(seed){let A=[];for(const f of F){const s=f.s.filter(v=>!(v in seed)),R=new Set();for(const w of f.r)if(f.s.every((v,i)=>!(v in seed)||seed[v]===((w>>i)&1)))R.add(local(w,s,f.s));A.push({s,r:[...R]})}if(A.some(f=>!f.r.length))return {contradiction:true};
 // Exact ANF of vector of factor violation indicators on the coordinate subcube.
 // Its coefficient span equals affine hull direction, by Mobius inversion.
 const col=new Map();let offset=0n,degree=0,degHist={};for(let i=0;i<A.length;i++){const f=A[i],a=Array(2**f.s.length).fill(1);for(const w of f.r)a[w]=0;const b=1n<<BigInt(i);for(let j=0;j<f.s.length;j++)for(let w=0;w<a.length;w++)if(w&(1<<j)){a[w]^=a[w^(1<<j)];C.anfOps++}let d=0;if(a[0])offset|=b;for(let w=1;w<a.length;w++)if(a[w]){const k=f.s.filter((v,j)=>w&(1<<j)).join(",");col.set(k,(col.get(k)||0n)^b);d=Math.max(d,k.split(",").length)}degree=Math.max(degree,d);degHist[d]=(degHist[d]||0)+1}
 const B=new Map();for(const a of col.values())rankInsert(B,a);const rank=B.size,copy=new Map(B),zeroInHull=!rankInsert(copy,offset);
 return {free:V.filter(v=>!(v in seed)).length,rank,zeroInHull,degree,degHist,monomials:col.size,pivots:[...B.keys()].sort((a,b)=>a-b),basisHash:sha(JSON.stringify([...B].map(([p,a])=>[p,a.toString(16)])))}
 }
 const rootHull=hull({[gauge]:0}),scores=V.filter(v=>v!==gauge).map(v=>[v,F.filter(f=>f.s.includes(v)).length]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);const split=scores[0]?.[0],children=split===undefined?[]:[0,1].map(b=>hull({[gauge]:0,[split]:b}));
 // Protected exact Boolean terminal with bounded search. Replay from root using independently coded propagation.
 let cap=5000;
 function search(seed){if(++C.searchNodes>cap)return {unknown:true};const d=gac(F,seed,"searchRows");if(!d)return {no:true};const v=scores.find(([v])=>d.get(v)===3)?.[0];if(v===undefined)return {sat:Object.fromEntries([...d].map(([v,m])=>[v,m===2?1:0]))};const l=search({...seed,[v]:0});if(!l.no&&!l.v)return l;const r=search({...seed,[v]:1});if(!r.no&&!r.v)return r;return {v,l,r}}
 const cert=search({[gauge]:0});function verify(c,seed){C.replayNodes++;const A=Object.assign({},seed);let change=true;while(change){change=false;for(const f of F){let rows=[];for(const w of f.r){C.replayRows++;if(f.s.every((v,i)=>!(v in A)||A[v]===((w>>i)&1)))rows.push(w)}if(!rows.length)return c.no===true;for(let i=0;i<f.s.length;i++){const v=f.s[i],b=(rows[0]>>i)&1;if(!(v in A)&&rows.every(w=>((w>>i)&1)===b)){A[v]=b;change=true}}}}if(c.no)return false;if(c.sat)return F.every(f=>f.r.includes(f.s.reduce((z,v,i)=>z|(c.sat[v]<<i),0)));if(c.v===undefined||c.v in A)return false;return verify(c.l,{...A,[c.v]:0})&&verify(c.r,{...A,[c.v]:1})}
 const terminal=cert.sat?"SAT":cert.unknown?"UNKNOWN":(cert.no||cert.v!==undefined)?"UNSAT":"UNKNOWN";const replay=terminal!=="UNKNOWN"&&verify(cert,{[gauge]:0});if(terminal!=="UNKNOWN"&&!replay)throw Error("terminal replay");
 
 // Independently derive each violation polynomial by explicit submask parity, including constant.
 // Retaining pivot output coordinates is exact iff all full augmented polynomials are in their span.
 const fullF=F,keep=new Set(rootHull.pivots||[]),keys=new Map();let coeffTests=0,redundancyXors=0;
 function poly(f){const s=f.s.filter(v=>v!==gauge),all=new Set(f.r),values=[];for(let w=0;w<2**s.length;w++){let y=0;f.s.forEach((v,i)=>{if(v!==gauge)y|=((w>>s.indexOf(v))&1)<<i});values.push(all.has(y)?0:1)}let row=0n;for(let w=0;w<values.length;w++){let bit=0;for(let u=w;;u=(u-1)&w){bit^=values[u];coeffTests++;if(!u)break}if(bit){const k=s.filter((v,i)=>w&(1<<i)).join(",");if(!keys.has(k))keys.set(k,keys.size);row|=1n<<BigInt(keys.get(k))}}return row}
 const rows=F.map(poly),B2=new Map();function ins(a,add){while(a){const l=a&(-a);if(B2.has(l)){a^=B2.get(l);redundancyXors++}else{if(add)B2.set(l,a);return false}}return true}
 for(const i of keep)ins(rows[i],true);if(rows.some(a=>!ins(a,false)))throw Error("not exact factor selection");
 const before={searchRows:C.searchRows,searchNodes:C.searchNodes,replayRows:C.replayRows,replayNodes:C.replayNodes};F=F.filter((_,i)=>keep.has(i));
 // Recompute active order; the old scores are safe because inactive variables are ignored.
 const reduced=search({[gauge]:0}),redReplay=verify(reduced,{[gauge]:0});
 const reducedTerminal=reduced.sat?"SAT":reduced.unknown?"UNKNOWN":(reduced.no||reduced.v!==undefined)?"UNSAT":"UNKNOWN";
 if(reducedTerminal!==terminal||!redReplay)throw Error("reduced replay");
 const reduction={before:fullF.length,after:F.length,coeffTests,redundancyXors,retained:[...keep],removedOwners:fullF.filter((_,i)=>!keep.has(i)).map(f=>f.o),searchRows:C.searchRows-before.searchRows,searchNodes:C.searchNodes-before.searchNodes,replayRows:C.replayRows-before.replayRows,replayNodes:C.replayNodes-before.replayNodes,terminal:reducedTerminal,certificate:reduced,certificateHash:sha(JSON.stringify(reduced))};F=fullF;
 let physicalCheck=null;if(terminal==="SAT"){const A={...cert.sat};for(const t of trace.slice().reverse()){const y=t.s.reduce((z,v,i)=>z|((A[v]||0)<<i),0);if(!(y in t.lift))throw Error("lift");A[t.v]=t.lift[y]}const x=port.map(([v,s])=>(A[v]||0)^s);physicalCheck=net.edges.every(([a,b,s])=>(x[a]^x[b])===s)&&net.types.every((t,i)=>t==="E"?x.slice(4*i,4*i+4).every(v=>v===x[4*i]):x.slice(4*i,4*i+4).reduce((a,b)=>a+b,0)===2);if(!physicalCheck)throw Error("physical witness")}
 return {initial,earlyForced:early.length,eliminated:trace.length,residual:{vars:V.length,factors:F.length,rows:F.reduce((s,f)=>s+f.r.length,0),id:sha(JSON.stringify(F)),owners:uniq(F.flatMap(f=>f.o)),gauge,split},rootHull,children,reduction,terminal,replay,physicalCheck,traceHash:sha(JSON.stringify(trace)),certificate:cert,certificateHash:sha(JSON.stringify(cert)),C,elapsedMs:Date.now()-start};
}
function execute(compiler,corpus,registry){const compile=new Function(compiler.slice(compiler.indexOf("function compile"),compiler.indexOf("function auditLocal"))+";return compile")();const out=[];
 for(const id of ["JOINT-24","RANDOM-3CNF-40"]){const x=corpus.instances.find(x=>x.id===id),reg=registry.instances.find(x=>x.alias==="EB-"+id),g=compile(x),bytes=JSON.stringify(g.network)+"\n",map=JSON.stringify(g.source_map)+"\n";if(sha(bytes)!==reg.sha256||bytes.length*8!==reg.N_bits||sha(x.dimacs)!==reg.source_cnf.sha256||x.dimacs.length*8!==reg.source_cnf.N_bits||sha(map)!==reg.source_map_sha256)throw Error("authentication "+id);out.push({id,instance:reg.instance_id,N:reg.N_bits,sourceMapHash:sha(map),guard:"EMPTY (global complement gauge discharged by symmetry)",result:run(g.network)})}
 return out;
}
if(typeof require!=="undefined"&&typeof process!=="undefined"&&process.argv[2]){const fs=require("node:fs");console.log(JSON.stringify(execute(fs.readFileSync(process.argv[2],"utf8"),JSON.parse(fs.readFileSync(process.argv[3],"utf8")),JSON.parse(fs.readFileSync(process.argv[4],"utf8"))),null,2))}
