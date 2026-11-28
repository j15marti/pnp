const fs=require('node:fs');
const pins={"registry":["research/coordination/shared-eb-2026-11-27/instance-registry-v1.json","0c14cdc57925788cf7a451dcd5aa171dce860f2c"],"compiler":["research/coordination/shared-eb-2026-11-27/compile.js","21b9d53fb8166c819b24e708656c742cd3c24f10"],"corpus":["research/coordination/shared-unsat-2026-11-27/benchmarks.json","e315349cd6c1fe3fa696504859f28312f6aab69a"],"native":["research/agents/ground-up-unsat-bounds/2026-11-27_T3_native_transport_replay/native.js","303d735ba73855b69b47df734d4d3686f760b215"],"runner":["research/agents/ground-up-unsat-bounds/2026-11-28_T3_owner_cube_native/run.js","7fb35af63bcc0f88a5045a073ff7d06cfd5b19a5"],"manifest":["research/agents/ground-up-unsat-bounds/2026-11-28_T3_owner_cube_native/manifest.json","71192c13472cacf5554a5b15d3aa81bb2b755cd6"],"peer":["research/proof-spine-2026-11-26/closure-exceptional-syndrome/2026-11-28_0452_T3_seed_rank_replay/joint-rank-certificate.json","97297a0e530965297aaae1b6f7197887448a5939"]};
const data=Object.fromEntries(Object.keys(pins).map(k=>[k,fs.readFileSync(process.argv[2]+'/'+k,'utf8')]));
const run=function run(data,pins){
 const {sha,norm,project,replay,up,solve,check,canon}=new Function(data.native+";return {sha,norm,project,replay,up,solve,check,canon};")();
 const compile=new Function(data.compiler.slice(data.compiler.indexOf("function compile("),data.compiler.indexOf("function auditLocal"))+";return compile;")();
 const prior=new Function("return ("+data.runner.slice(data.runner.indexOf("const run=")+10,data.runner.lastIndexOf(";\nconsole.log(")).replace("let roots=[];","return {makeNative};let roots=[];")+")")()(data,pins);
 const A=(x,s)=>{if(!x)throw Error(s)},enc=x=>JSON.stringify(x)+"\n",hx=x=>x.toString(16),reg=JSON.parse(data.registry),cor=JSON.parse(data.corpus),manifest=JSON.parse(data.manifest);
 const parity=x=>{let z=0;while(x){z^=1;x&=x-1n}return z},top=x=>x.toString(2).length-1;
 // Fixed polynomial cap on abstract work, separately from source preprocessing. Charge vector bit width in bound, not pretend to measure physical bit time.
 function module(g,b,seeds,mode){
  const ids=[...new Set(b.root)].sort((a,b)=>a-b),ix=new Map(ids.map((x,i)=>[x,i+1])),r=ids.length,bit=v=>1n<<BigInt(ix.get(v)),p=i=>bit(b.root[i])^BigInt(b.sign[i]);
  let owners=[];for(let j=0;j<g.types.length;j++)if(g.types[j]==="B"){let q=[0,1,2,3].map(t=>p(4*j+t));owners.push({id:j,q,eq:q.reduce((x,y)=>x^y,0n),forms:[q[0]^q[1],q[0]^q[2]]})}
  let B=new Map(),work={reduce:0,xor:0,tables:0,pairs:0,checks:0,coord:0,assignments:0,sourceCheck:0},trace=[],rounds=[],maxEvents=3000000,terminal=null;
  const tick=(k,n=1)=>{work[k]+=n;if(Object.values(work).reduce((a,b)=>a+b,0)>maxEvents)throw Error("cap")};
  function reduce(x){let z=0n;while(x>1n){tick("reduce");let k=top(x);if(B.has(k)){x^=B.get(k);tick("xor")}else{let t=1n<<BigInt(k);z^=t;x^=t}}return z^x}
  function add(x){x=reduce(x);if(x===1n){terminal={status:"NO",kind:"affine contradiction"};return true}if(!x)return false;B.set(top(x),x);return true}
  // Canonical basis of a local direction space (rref) and complete map for small union.
  function span(vs){let M=new Map();for(let x of vs){while(x){tick("coord");let k=top(x);if(M.has(k)){x^=M.get(k);tick("xor")}else{M.set(k,x);break}}}let keys=[...M.keys()].sort((a,b)=>a-b);for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++)if(M.get(keys[j])>>BigInt(keys[i])&1n){M.set(keys[j],M.get(keys[j])^M.get(keys[i]));tick("xor")}return keys.map(k=>M.get(k))}
  function combos(vs){let a=[0n];for(let v of vs)a.push(...a.map(x=>x^v));return a}
  function rows(os){let F=os.flatMap(o=>o.forms.map(f=>reduce(f))),V=span(F.map(f=>f&~1n)),C=combos(V),masks=F.map(f=>{let j=C.indexOf(f&~1n);A(j>=0,"coord");return [j,Number(f&1n)]});let S=[];
   for(let w=0;w<C.length;w++){tick("tables");let ok=true;for(let i=0;i<masks.length;i+=2){let [u,a]=masks[i],[v,b]=masks[i+1];if(!(parity(BigInt(w&u))^a)&&!(parity(BigInt(w&v))^b)){ok=false;break}}if(ok)S.push(w)}return {V,C,S}}
  // Independent support checker: enumerate values of all actual four port differences, count original B occupancy with first bit zero. Complement preserves occupancy two.
  function audit(os,T){let S=[];for(let w=0;w<T.C.length;w++){let good=true;for(let o of os){let d=o.q.map(q=>reduce(q^o.q[0]));let a=[];for(let f of d){tick("checks");let j=T.C.indexOf(f&~1n);A(j>=0,"audit span");a.push(parity(BigInt(w&j))^Number(f&1n))}if(a.reduce((a,b)=>a+b,0)!==2){good=false;break}}if(good)S.push(w)}A(enc(S)===enc(T.S),"independent occupancy mismatch")}
  function deductions(T){if(!T.S.length)return [1n];let out=[];for(let j=1;j<T.C.length;j++){let a=parity(BigInt(j&T.S[0]));if(T.S.every(w=>parity(BigInt(w&j))===a))out.push(T.C[j]^BigInt(a))}return out}
  function lift(values){let a=values;for(let k of [...B.keys()].sort((a,b)=>a-b)){let row=B.get(k),v=parity((row&~(1n<<BigInt(k))&~1n)&a)^Number(row&1n);if(v)a|=1n<<BigInt(k)}let x=b.root.map((v,i)=>Number((a&bit(v))!==0n)^b.sign[i]);for(let [u,v,s] of g.edges){tick("sourceCheck");A((x[u]^x[v])===s,"edge witness")}for(let j=0;j<g.types.length;j++){tick("sourceCheck");let z=x.slice(4*j,4*j+4);A(g.types[j]==="E"?z.every(v=>v===z[0]):z.reduce((a,b)=>a+b,0)===2,"owner witness")}return x}
  try{
   add(bit(b.gauge));for(let o of owners){add(o.eq);if(terminal)break}const initial=B.size;
   for(let [u,v,s] of seeds){add(p(u)^p(v)^BigInt(s));if(terminal)break}
   while(!terminal){
    let start=B.size,groups=new Map();
    for(let o of owners){let T=rows([o]),k=T.V.map(hx).join(",");if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o)}
    let G=[...groups.values()].map(os=>({os,T:rows(os)})),round={rank:start,groups:G.length,active:G.filter(g=>g.T.S.length!==g.T.C.length).length,localAdded:0,pairAdded:0,pairCandidates:0};rounds.push(round);
    let pending=[];
    for(let g of G){let D=deductions(g.T);if(D.length){audit(g.os,g.T);for(let d of D)if(reduce(d)!==0n)pending.push({owners:g.os.map(o=>o.id),d,kind:"same"})}}
    if(mode==="overlap"&&!pending.length){
      let M=new Map(),pairs=new Set();
      for(let i=0;i<G.length;i++){let t=G[i].T;if(t.S.length===t.C.length)continue;for(let v of t.C.slice(1)){let k=hx(v);if(!M.has(k))M.set(k,[]);M.get(k).push(i)}}
      for(let L of M.values())for(let a=0;a<L.length;a++)for(let j=a+1;j<L.length;j++){tick("pairs");let i=L[a],k=L[j],key=i+","+k;if(pairs.has(key))continue;pairs.add(key);round.pairCandidates++;let os=[...G[i].os,...G[k].os],T=rows(os);A(T.V.length<=3,"overlap");let D=deductions(T);if(D.length){audit(os,T);for(let d of D)if(reduce(d)!==0n)pending.push({owners:os.map(o=>o.id),d,kind:"pair"})}}
    }
    for(let d of pending){if(reduce(d.d)===0n)continue;trace.push({owners:d.owners,kind:d.kind,equation:hx(d.d),rankBefore:B.size});add(d.d);round[d.kind==="same"?"localAdded":"pairAdded"]++;if(terminal)break}
    if(terminal)break;if(B.size>start)continue;
    // Direct-sum factorization in a basis of the full remaining form span. Never confuse affine hull with exact allowed rows.
    let live=G.filter(g=>g.T.S.length!==g.T.C.length),L=new Map(),tags=[];
    function put(x){let t=0n;while(x){tick("coord");let k=top(x);if(!L.has(k)){let j=tags.length;tags.push(x);L.set(k,[x,1n<<BigInt(j)]);return}let [z,v]=L.get(k);x^=z;t^=v}}
    for(let g of live)for(let v of g.T.V)put(v);
    function coord(x){let t=0n;while(x){tick("coord");let k=top(x);A(L.has(k),"coord member");let [z,v]=L.get(k);x^=z;t^=v}return t}
    let parent=tags.map((_,i)=>i);function root(i){while(parent[i]!==i)i=parent[i];return i}
    let FF=live.map(g=>{let C=g.T.V.map(coord),indices=[];for(let z=C.reduce((a,b)=>a|b,0n);z;z&=z-1n)indices.push(top(z&-z));for(let i of indices.slice(1))parent[root(i)]=root(indices[0]);return {g,C,indices}});
    let parts=new Map();for(let f of FF){let k=root(f.indices[0]);if(!parts.has(k))parts.set(k,{f:[],v:new Set()});let q=parts.get(k);q.f.push(f);for(let j of f.indices)q.v.add(j)}
    let sizes=[...parts.values()].map(x=>x.v.size).sort((a,b)=>b-a),chosen=0n,unknown=false,partResults=[];
    for(let q of parts.values()){let vv=[...q.v],n=vv.length;if(n>12){unknown=true;partResults.push({rank:n,status:"UNKNOWN"});continue}let ok=false;for(let w=0;w<2**n;w++){tick("assignments");let z=vv.reduce((a,i,j)=>a^((w>>j&1)?1n<<BigInt(i):0n),0n);if(q.f.every(f=>{let t=f.C.reduce((a,c,i)=>a|(parity(c&z)<<i),0);return f.g.T.S.includes(t)})){chosen^=z;ok=true;break}}partResults.push({rank:n,status:ok?"YES":"NO",owners:q.f.flatMap(f=>f.g.os.map(o=>o.id))});if(!ok){terminal={status:"NO",kind:"exact direct-sum component",partResults};break}}
    if(!terminal){if(unknown)terminal={status:"UNKNOWN",kind:"component rank cap",sizes,partResults};else{ // solve independent linear forms for the chosen values, then original parity basis
      for(let j=0;j<tags.length;j++)add(tags[j]^BigInt(Number(chosen>>BigInt(j)&1n)));A(!terminal,"chosen independent forms");terminal={status:"YES",kind:"direct sum lift",sizes,partResults,witness:lift(0n)};
    }}break;
   }
   return {mode,status:terminal.status,terminal,initialRank:initial,finalRank:B.size,carrierCount:r,owners:owners.length,rounds,trace,work};
  }catch(e){if(e.message!=="cap")throw e;return {mode,status:"UNKNOWN",reason:"event cap",carrierCount:r,owners:owners.length,rank:B.size,rounds,trace,work}}
 }
 function reverse(C,pins){let m={scans:0,lits:0},a=new Map(pins);while(true){let changed=false;for(let i=C.length-1;i>=0;i--){let c=C[i],f=[],sat=false;m.scans++;for(let l of c){m.lits++;let x=a.get(Math.abs(l));if(x===undefined)f.push(l);else if(x===+(l>0))sat=true}if(sat)continue;if(!f.length)return {...m,conflict:true};if(f.length===1){a.set(Math.abs(f[0]),+(f[0]>0));changed=true}}if(!changed)return {...m,conflict:false}}}
 let roots=[],controls=[];
 for(let alias of ["JOINT-24","RANDOM-3CNF-40"]){let s=cor.instances.find(x=>x.id===alias),R=reg.instances.find(x=>x.alias==="EB-"+alias),g=compile(s);A(sha(enc(g.network))===R.sha256&&enc(g.network).length*8===R.N_bits&&sha(s.dimacs)===R.source_cnf.sha256&&s.dimacs.length*8===R.source_cnf.N_bits&&sha(enc(g.source_map))===R.source_map_sha256,"auth");
  let b=norm(g.network),early={scans:0,lits:0,cap:10000000},u=up(b.C,[],early);let p=project(b.C,128),q=replay(b.C,p.trace);A(enc(p.C)===enc(q.C),"projection");
  let cnf=s.dimacs.trim().split("\n").slice(1).map(l=>canon(l.trim().split(/\s+/).map(Number).slice(0,-1))),cs=solve(cnf,500000),cv=cs.status==="UNSAT"?check(cnf,cs.tree):null,bs=solve(p.C,500000),bc=bs.status==="UNSAT"?check(q.C,bs.tree):null;
  let arms=[module(g.network,b,[],"same"),module(g.network,b,[],"overlap")],peer=[];
  if(alias==="JOINT-24"){A(sha(data.peer)==="25ec26fee03f7e0a2fd13941c3de15eb7c1adc4e184625d57b38e500130dcaea","peer hash");let S=[[0,433,0],[0,561,0],[0,960,1],[0,969,0]],available=new Set(p.C.flat().map(Math.abs));
   for(let [a,c,z] of S){let x=b.root[a],y=b.root[c],v=z^b.sign[a]^b.sign[c];A(available.has(x)&&available.has(y),"peer map");let tests=[0,1].map(i=>reverse(q.C,[[x,i],[y,i^v^1]]));A(tests.every(t=>t.conflict),"peer guard replay");peer.push({ports:[a,c,z],carriers:[x,y,v],tests})}
   arms.push({...module(g.network,b,S,"overlap"),seeded:true});for(let i=0;i<S.length;i++)arms.push({...module(g.network,b,S.filter((_,j)=>j!==i),"overlap"),omitted:i});
  }
  roots.push({alias,source:R,early,units:[...u.A],norm:{vis:b.vis,rows:b.rows,gauge:b.gauge,mapSha:sha(enc([b.root,b.sign]))},projection:{trace:p.trace,scans:p.scans,pairs:p.pairs,replayScans:q.scans,replayPairs:q.pairs,sha:sha(enc(p.C))},baseline:bs,baselineCheck:bc,cnf:cs,cnfCheck:cv,arms,peer});
 }
 for(let e of manifest.native){let {k,no}=e.index,g=prior.makeNative(k,no);A(sha(enc(g))===e.sha256&&enc(g).length*8===e.N_bits,"control auth");let b=norm(g),x=module(g,b,[],"same"),y=module(g,b,[],"overlap");A(x.status===(no?"NO":"YES")&&y.status===x.status,"control label");controls.push({source:e,k,no,arms:[x,y],norm:{vis:b.vis,rows:b.rows,gauge:b.gauge}})}
 return {roots,controls};
};
console.log(JSON.stringify(run(data,pins),null,2));
