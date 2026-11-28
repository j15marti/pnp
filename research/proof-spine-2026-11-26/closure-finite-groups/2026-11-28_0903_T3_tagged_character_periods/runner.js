const pins={
  "compiler": [
    "research/coordination/shared-eb-2026-11-27/compile.js",
    "21b9d53fb8166c819b24e708656c742cd3c24f10"
  ],
  "corpus": [
    "research/coordination/shared-unsat-2026-11-27/benchmarks.json",
    "e315349cd6c1fe3fa696504859f28312f6aab69a"
  ],
  "registry": [
    "research/coordination/shared-eb-2026-11-27/instance-registry-v1.json",
    "0c14cdc57925788cf7a451dcd5aa171dce860f2c"
  ],
  "norm": [
    "research/coordination/2026-11-28_0800_UCAC_review/indexed-interface.js",
    "6277d9ebab00ac99bcd5892b9e8aa0d7d36eb4b7"
  ],
  "audit": [
    "research/coordination/2026-11-28_0900_UCAC_review/tagged-audit.js",
    "da892344d80175e8403dd9fef7c2b893744e6ddf"
  ]
};
const run=function(d,id){
let compile=Function(d.compiler.slice(d.compiler.indexOf("function compile("),d.compiler.indexOf("function auditLocal("))+";return compile")(),sha=Function(d.norm.slice(0,d.norm.indexOf("function experiment("))+";return sha")(),norm=Function(d.norm.slice(d.norm.indexOf("function experiment("),d.norm.indexOf("let F=rows.map"))+"return {n,H,L,rows,g,roots,find,dig,N,cnfSha,mapSha,joins,hops,wordChecks}};return experiment")(),audit=Function(d.audit.slice(0,d.audit.indexOf("const fs=require"))+";return audit")();
const x=id==="SAT-CONTROL"?{id,nvars:3,dimacs:"p cnf 3 1\n1 2 3 0\n"}:JSON.parse(d.corpus).instances.find(x=>x.id===id),expected=JSON.parse(d.registry).instances.find(x=>x.alias==="EB-"+id),y=norm(x,expected,compile,sha);if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("SHA");if(id!=="SAT-CONTROL"&&!expected)throw Error("registry");let start=Date.now(),b=audit(y),rs=b.certificate.rows;
const bit=(w,i)=>(w>>i)&1;
function basis(xs){let B=new Map();for(let x of xs){while(x){let j=x.toString(2).length-1;if(B.has(j))x^=B.get(j);else{B.set(j,x);break}}}return [...B.values()]}
function span(B){let a=[0];for(let v of B)a.push(...a.map(x=>x^v));return a}
function parity(x){let b=0;while(x){x&=x-1;b^=1}return b}
function analyze(guard){let local=[],checks=0,periodTests=0,specChecks=0,raw=0,compressed=0,rankOps=0;
let M=new Map(),q=0;for(let R of rs)for(let v of R.v){if(!M.has(v))M.set(v,[]);M.get(v).push(R)}
let masks=new Map(rs.map(R=>[R,R.v.map(()=>0n)]));for(let [v,os] of M)for(let j=1;j<os.length;j++){let m=1n<<BigInt(q++);for(let R of [os[0],os[j]])masks.get(R)[R.v.indexOf(v)]^=m}
const tag=(R,w)=>masks.get(R).reduce((z,m,j)=>z^(bit(w,j)?m:0n),0n);
let all=[];
for(let [i,R] of rs.entries()){let S=R.a.filter(w=>R.v.every((v,j)=>!guard.has(v)||bit(w,j)===guard.get(v)));if(!S.length)throw Error("empty");let a=S[0],V=basis(S.map(w=>w^a)),Q=new Set(S),owners=new Set(R.owners),F=y.rows.filter(f=>f.owners.some(o=>owners.has(o))),ix=new Map(R.v.map((v,i)=>[v,i])),masks=R.v.map((_,j)=>V.reduce((m,v,k)=>m|(bit(v,j)<<k),0)),chars=new Set(),active=new Set();
for(let f of F){let c=new Map(),cols=new Map();for(let [v,s] of f.ports)if(ix.has(v)){let j=ix.get(v),h=masks[j];cols.set(j,(cols.get(j)||0)+(s?-1:1));if(h)c.set(h,(c.get(h)||0)+(bit(a,j)^s?1:-1))}for(let [j,z] of cols)if(z)active.add(j);for(let [h,z] of c)if(z)chars.add(h)}
let rank=basis([...chars]).length,actRank=basis([...active].map(j=>masks[j])).length;
let per=[];for(let u=0;u<2**V.length;u++){specChecks++;if([...chars].every(h=>!parity(h&u)))per.push(V.reduce((z,v,j)=>z^(bit(u,j)?v:0),0))}
let P=basis(per),demand=w=>F.map(f=>2-f.ports.filter(([v])=>ix.has(v)).reduce((s,[v,p])=>s+(bit(w,ix.get(v))^p),0)).join(",");
for(let w of span(V).map(w=>w^a))for(let t of P){checks++;if(demand(w)!==demand(w^t))throw Error("character verification")}
let E=[];for(let t of S.map(w=>w^a)){let ok=true;for(let w of S){periodTests++;if(!Q.has(w^t)){ok=false;break}}if(ok)E.push(t)}let H=basis(E);if(E.length!==2**H.length||P.some(t=>!E.includes(t)))throw Error("period failure");
let tagP=H.map(t=>tag(R,t));all.push(...tagP);raw+=new Set(S.map(w=>tag(R,w))).size;local.push({owners:R.owners,v:R.v,support:S.length,activeRank:actRank,characterRank:rank,affineDim:V.length,demandBasis:P,responseBasis:H,tagBasis:tagP.map(String)})}
let G=new Map();for(let v of all){while(v){rankOps++;let j=v.toString(2).length-1;if(G.has(j))v^=G.get(j);else{G.set(j,v);break}}}
let gs=[...G].sort((a,b)=>b[0]-a[0]),reduce=v=>{for(let [j,t] of gs)if((v>>BigInt(j))&1n){rankOps++;v^=t}return v};
for(let [i,R] of rs.entries()){let S=R.a.filter(w=>R.v.every((v,j)=>!guard.has(v)||bit(w,j)===guard.get(v)));compressed+=new Set(S.map(w=>reduce(tag(R,w)))).size}
return {guard:[...guard],tagDimension:q,jointRank:G.size,raw,compressed,localDemandRank:local.reduce((s,L)=>s+L.demandBasis.length,0),localResponseRank:local.reduce((s,L)=>s+L.responseBasis.length,0),activeRank:local.reduce((s,L)=>s+L.activeRank,0),characterRank:local.reduce((s,L)=>s+L.characterRank,0),checks,periodTests,specChecks,rankOps,local,quotientBasis:gs.map(([j,v])=>[j,String(v)])}}
let root=analyze(new Map()),guard=analyze(new Map([[b.certificate.gauge,0]]));
return {id,auth:{sha:y.dig,N:y.N,cnfSha:y.cnfSha,mapSha:y.mapSha},originalIds:{vertices:[0,y.g.types.length-1],ports:[0,4*y.g.types.length-1],edges:[0,y.g.edges.length-1]},base:b.summary,root,guard,elapsed:Date.now()-start};
};
const fs=require('node:fs');const d=Object.fromEntries(Object.keys(pins).map(k=>[k,fs.readFileSync(k+'.txt','utf8')]));for(const id of ['JOINT-24','RANDOM-3CNF-40','SAT-CONTROL'])console.log(JSON.stringify(run(d,id)));
