// node FILE corpus.json defect-packing.json compile.js registry.json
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
 const guards=[[[32,0]],[[32,1],[6,0]],[[32,1],[6,1],[9,0]],[[32,1],[6,1],[9,1]]];
 for(let k=0;k<8;k++){let x=new Map([32,6,9].map((v,j)=>[v,(k>>j)&1]));if(guards.filter(g=>g.every(([v,b])=>x.get(v)===b)).length!==1)throw Error("guard cover")}
 const baseline=propagate(T,[]), verified=guards.map(g=>propagate(T,g));
 const ablations=guards.flatMap(g=>g.map((_,i)=>g.filter((_,j)=>i!==j))).filter((g,i,a)=>a.findIndex(h=>JSON.stringify(h)===JSON.stringify(g))===i).filter(g=>g.length).map(g=>propagate(T,g));
 const rootStats={enumerated,literalVisits,rows:T.reduce((a,t)=>a+t.rows.length,0),blocks:T.length};
 // Small paired controls: satisfiable chain vs parity cycle; exact same domain/scopes, only final sign changes. Encode pair equality/disequality as CNF.
 const controls=[];for(const m of [4,8,16,32])for(const bad of [false,true]){let C=[],B=[];for(let i=1;i<=m;i++){let j=i%m+1,flip=bad&&i===m;C.push(flip?[i,j]:[-i,j],flip?[-i,-j]:[i,-j]);B.push([2*i-1,2*i])}let Q=makeTables(C,B),root=propagate(Q,[]),a=propagate(Q,[[1,0]]),b=propagate(Q,[[1,1]]);let witness=0n;let valid=C.every(c=>c.some(l=>Boolean(witness&bit(Math.abs(l)))===(l>0)));if(bad&&(a.result!=="UNSAT"||b.result!=="UNSAT")||!bad&&!valid)throw Error("control");controls.push({m,bad,root:root.result,guard0:a.result,guard1:b.result,zeroWitness:valid})}
 return {auth,source:"STRICT-EB4-v1",guard:"EMPTY",residual:"ROOT",native:{components:names.size,balanceRows:G.network.types.filter(t=>t==="B").length,localChecks,lifts,guardMap:[32,6,9].map(v=>[v,G.source_map.representative_ports["x"+v],G.source_map.representative_ports.f])},rootStats,baseline,verified,ablations,controls,allVerified:verified.every(q=>q.result==="UNSAT")};
}
const fs=require('node:fs'),crypto=require('node:crypto');const [corpus,packing,compiler,registry]=process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'));console.log(JSON.stringify(run({corpus,packing,compiler,registry},s=>crypto.createHash('sha256').update(s).digest('hex')),null,2));
