// node FILE corpus.json defect-packing.json compile.js registry.json
function blind(T,bit){
 const n=40,cap=45000000,g=T.length, masks=T.map(t=>t.mask), edges=masks.map((m,i)=>masks.map((q,j)=>i===j?0n:m&q)), neighbors=edges.map(row=>row.map((m,j)=>m?j:-1).filter(j=>j>=0));
 let work=0,probeCount=0, logs=[],forced=[],root=T.map(t=>t.rows.slice());
 function close(R,dirty){let Q=[],flag=new Set(),head=0;function push(i,j){let k=i*g+j;if(!flag.has(k)){flag.add(k);Q.push(k)}}for(const j of dirty)for(const i of neighbors[j])push(i,j);
 while(head<Q.length){let k=Q[head++];flag.delete(k);let i=Math.floor(k/g),j=k%g,m=edges[i][j];let S=new Set();for(const x of R[j]){if(++work>cap)return "CAP";S.add(x&m)}let a=[];for(const x of R[i]){if(++work>cap)return "CAP";if(S.has(x&m))a.push(x)}if(!a.length)return "UNSAT";if(a.length!==R[i].length){R[i]=a;for(const u of neighbors[i])if(u!==j)push(u,i)}}return "STALLED"}
 function pin(R,v,b){let dirty=[];for(let i=0;i<g;i++){if(!(masks[i]&bit(v)))continue;let a=[];for(const x of R[i]){if(++work>cap)return null;if(Number(Boolean(x&bit(v)))===b)a.push(x)}R[i]=a;dirty.push(i)}return dirty}
 let state=close(root,Array.from({length:g},(_,i)=>i)),rootWork=work,rootRows=root.reduce((s,r)=>s+r.length,0);if(state!=="STALLED")return {state,work,rootWork,rootRows,forced,logs};
 // No peer guard choices or peer order. Scan original variable IDs; after each forced fact restart on the reduced root.
 while(work<cap){let progress=false;for(let v=1;v<=n&&!progress;v++){if(forced.some(p=>p[0]===v))continue;for(let b=0;b<2;b++){let start=work,R=root.map(r=>r.slice()),d=pin(R,v,b);let s=d===null?"CAP":R.some(r=>!r.length)?"UNSAT":close(R,d);probeCount++;logs.push({v,b,s,visits:work-start});if(s==="CAP")return {state:"UNKNOWN_CAP",work,rootWork,rootRows,forced,logs,probeCount};if(s==="UNSAT"){forced.push([v,1-b]);let d2=pin(root,v,1-b);let ss=d2===null?"CAP":root.some(r=>!r.length)?"UNSAT":close(root,d2);if(ss!=="STALLED")return {state:ss==="CAP"?"UNKNOWN_CAP":ss,work,rootWork,rootRows,forced,logs,probeCount};progress=true;break}}}if(!progress)return {state:"UNKNOWN_FIXED_POINT",work,rootWork,rootRows,forced,logs,probeCount}}return {state:"UNKNOWN_CAP",work,rootWork,rootRows,forced,logs,probeCount}
}
function run(deps, hash) {
 const X=JSON.parse(deps.corpus).instances.find(x=>x.id==="RANDOM-3CNF-40"), reg=JSON.parse(deps.registry).instances.find(x=>x.alias==="EB-RANDOM-3CNF-40");
 const compile=new Function(deps.compiler.slice(deps.compiler.indexOf("function compile"),deps.compiler.indexOf("function auditLocal"))+";return compile")();
 const G=compile(X), bytes=JSON.stringify(G.network)+"\n", mapbytes=JSON.stringify(G.source_map)+"\n";
 const auth={native:hash(bytes),N:bytes.length*8,cnf:hash(X.dimacs),map:hash(mapbytes),packing:hash(deps.packing)};
 if(auth.native!==reg.sha256||auth.N!==reg.N_bits||auth.cnf!==reg.source_cnf.sha256||auth.map!==reg.source_map_sha256||auth.packing!=="0d785ca0e8c1107a8473592b46e3243fb8911897fc3cdbe1e0c9826e73846abc")throw Error("authentication");
 const clauses=X.dimacs.trimEnd().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));
 // Native source-map replay: reconstruct every signed equality component, then check all B rows against the claimed exact two-row gadgets.
 const n=G.network.types.length*4, par=Int32Array.from({length:n},(_,i)=>i), sign=new Uint8Array(n);
 function find(i){if(par[i]===i)return [i,0];let [r,t]=find(par[i]);sign[i]^=t;par[i]=r;return [r,sign[i]]}
 function link(i,j,k){let [a,b]=find(i),[c,d]=find(j);if(a===c){if((b^d)!==k)throw Error("bad equality")}else{if(a>c)[a,c]=[c,a];par[c]=a;sign[c]=b^d^k}}
 for(const [a,b,s] of G.network.edges)link(a,b,s);
 G.network.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)link(4*i,4*i+j,0)});
 let names=new Map();
 for(const [key,[p,s]] of Object.entries(G.source_map.representative_ports)){let [r,t]=find(p);if(names.has(r))throw Error("alias collision");names.set(r,[key,s^t])}
 const key=a=>a.map(([v,s])=>v+":"+s).sort().join("|");
 let expected=new Map(), actual=new Map();const add=(m,k)=>m.set(k,(m.get(k)||0)+1);
 for(let i=0;i<clauses.length;i++){let [a,b,c]=clauses[i], L=x=>["x"+Math.abs(x),Number(x<0)];for(let j=0;j<2;j++){add(expected,key([L(a),L(b),["z"+i,0],["w"+i+"_0",0]]));add(expected,key([["z"+i,1],L(c),["f",0],["w"+i+"_1",0]]))}}
 G.network.types.forEach((t,i)=>{if(t==="B"){let ports=[0,1,2,3].map(j=>{let [r,s]=find(4*i+j),v=names.get(r);if(!v)throw Error("unmapped B port");return [v[0],v[1]^s]});add(actual,key(ports))}});
 if(expected.size!==actual.size||[...expected].some(([k,v])=>actual.get(k)!==v))throw Error("native row mismatch");
 if(new Set(Array.from({length:n},(_,i)=>find(i)[0])).size!==names.size)throw Error("unmapped component");
 let lifts=0,localChecks=0;for(let f=0;f<2;f++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){let hit=0,k=(a^f)+(b^f)+(c^f);for(let z=0;z<2;z++)for(let w=0;w<2;w++)for(let e=0;e<2;e++){localChecks++;if(a+b+z+w===2&&1-z+c+f+e===2){hit++;lifts++;if((w^e)!==Number(k===2)||k===0)throw Error("charge transport")}}if(Boolean(hit)!==Boolean(k))throw Error("lift")}
 const packingRows=JSON.parse(deps.packing).packing.cert, owned=new Set();
 const blocks=packingRows.map(g=>{for(const i of g){if(owned.has(i)||i<1||i>clauses.length)throw Error("ownership");owned.add(i)}return g});for(let i=1;i<=clauses.length;i++)if(!owned.has(i))blocks.push([i]);
 const bit=v=>1n<<BigInt(v-1);
 let enumerated=0,literalVisits=0;
 function makeTables(C,B){return B.map(ids=>{let V=[...new Set(ids.flatMap(i=>C[i-1].map(Math.abs)))].sort((a,b)=>a-b),mask=V.reduce((m,v)=>m|bit(v),0n),rows=[];if(V.length>20)throw Error("scope cap");for(let q=0;q<2**V.length;q++){enumerated++;let x=0n;for(let j=0;j<V.length;j++)if((q>>j)&1)x|=bit(V[j]);let ok=true;for(const i of ids){let hit=false;for(const l of C[i-1]){literalVisits++;if(Boolean(x&bit(Math.abs(l)))===(l>0)){hit=true;break}}if(!hit){ok=false;break}}if(ok)rows.push(x)}return {ids,mask,rows}})}
 const T=makeTables(clauses,blocks);
 function propagate(tables,pins,cap=12000000){
  let vis=0,rounds=0,removed=0;const R=tables.map(t=>t.rows.filter(x=>pins.every(([v,b])=>!(t.mask&bit(v))||Number(Boolean(x&bit(v)))===b)));
  const overlaps=tables.map((t,i)=>tables.map((u,j)=>i===j?0n:t.mask&u.mask));
  while(true){rounds++;let changed=0;for(let i=0;i<R.length;i++){if(!R[i].length)return {pins,result:"UNSAT",vis,rounds,removed,empty:tables[i].ids};for(let j=0;j<R.length;j++){let m=overlaps[i][j];if(!m)continue;let S=new Set();for(const x of R[j]){if(++vis>cap)return {pins,result:"UNKNOWN_CAP",vis,rounds,removed};S.add(x&m)}let old=R[i],next=[];for(const x of old){if(++vis>cap)return {pins,result:"UNKNOWN_CAP",vis,rounds,removed};if(S.has(x&m))next.push(x)}let d=old.length-next.length;changed+=d;removed+=d;R[i]=next;if(!next.length)return {pins,result:"UNSAT",vis,rounds,removed,empty:tables[i].ids}}}if(!changed)return {pins,result:"UNKNOWN_FIXED_POINT",vis,rounds,removed,surviving:R.reduce((a,b)=>a+b.length,0)}}
 }

 return blind(T,bit);
}

const fs=require('node:fs'),crypto=require('node:crypto');const [corpus,packing,compiler,registry]=process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'));console.log(JSON.stringify(run({corpus,packing,compiler,registry},s=>crypto.createHash('sha256').update(s).digest('hex')),null,2));
