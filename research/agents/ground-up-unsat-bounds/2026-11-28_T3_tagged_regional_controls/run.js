const fs=require('node:fs');
const pins={"registry":["research/coordination/shared-eb-2026-11-27/instance-registry-v1.json","0c14cdc57925788cf7a451dcd5aa171dce860f2c"],"compiler":["research/coordination/shared-eb-2026-11-27/compile.js","21b9d53fb8166c819b24e708656c742cd3c24f10"],"corpus":["research/coordination/shared-unsat-2026-11-27/benchmarks.json","e315349cd6c1fe3fa696504859f28312f6aab69a"],"native":["research/agents/ground-up-unsat-bounds/2026-11-27_T3_native_transport_replay/native.js","303d735ba73855b69b47df734d4d3686f760b215"],"peer":["research/proof-spine-2026-11-26/closure-shared-wheels/2026-11-28_0737_T1_high_projection/component-results.json","4a5d9274e52bdaeca9bb82f1c476913b5377059f"]};
const data=Object.fromEntries(Object.keys(pins).map(k=>[k,fs.readFileSync(process.argv[2]+'/'+k,'utf8')]));
const run=function run(data,pins){
 const {sha,norm,project,replay,up,solve,check,canon,key}=new Function(data.native+";return {sha,norm,project,replay,up,solve,check,canon,key};")();
 const compile=new Function(data.compiler.slice(data.compiler.indexOf("function compile("),data.compiler.indexOf("function auditLocal"))+";return compile;")();
 const A=(b,s)=>{if(!b)throw Error(s)}, enc=x=>JSON.stringify(x)+"\n", sorted=x=>[...new Set(x)].sort((a,b)=>a-b);
 A(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha test");
 function make(k,kind,no){
  let types=[],edges=[],used=[],occ=new Map(),rows=[];
  const V=t=>{types.push(t);used.push(0);return types.length-1},P=v=>{A(used[v]<4,"port");return 4*v+used[v]++},E=(a,b,s=0)=>edges.push([a,b,s]);
  function wire(a,b,s){let v=Array.from({length:5},()=>V("E"));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)}
  const row=(...p)=>rows.push(p);
  if(kind==="small"){for(let i=0;i<k;i++){let a="x"+i,b="x"+((i+1)%k),l="l"+i,m="m"+i,s=no&&i===k-1?1:0;row([a,0],[a,0],[l,0],[m,0]);row([b,s],[b,s],[l,0],[m,0])}}
  else {
   let q=2*k+2;
   for(let i=0;i<q;i++){let l="c"+((i+q-1)%q),m="c"+i;if(i===0||i===q-1){let s=no&&i===q-1?1:0;row(["s",s],["s",s],[l,0],[m,0])}else {let x="x"+Math.floor((i-1)/2);row([x,0],[x,1],[l,0],[m,0])}}
   row(["s",0],["s",0],["p",0],["p",0]);
  }
  for(const r of rows){let v=V("B");for(let [id,s] of r){if(!occ.has(id))occ.set(id,[]);occ.get(id).push([P(v),s])}}
  for(let O of occ.values()){A(O.length%2===0&&O.length>=2,"occ");if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}let a=Array.from({length:(O.length-2)/2},()=>V("E"));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let j=0;for(let v of a)while(used[v]<4){let [p,s]=O[j++];wire(P(v),p,s)}A(j===O.length,"fanout")}
  A(used.every(x=>x===4),"degree");return {format:"STRICT-EB4-v1",types,edges}
 }
 const mk=()=>({scans:0,lits:0,nodes:0,cap:2000000});
 function solveCNF(C,vs,pins=[]){let m=mk(),witness=null;function go(p){m.nodes++;let r=up(C,p,m);if(r.conflict)return null;if(r.all){witness=vs.map(v=>[v,r.A.get(v)||0]);return "SAT"}let v=[...r.score].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0],a=go([...p,[v,0]]);if(witness)return "SAT";let b=go([...p,[v,1]]);return witness?"SAT":[v,a,b]}
  try{let t=go(pins);return {status:witness?"SAT":"UNSAT",tree:t,witness,m}}catch(e){if(e.message!=="cap")throw e;return {status:"UNKNOWN",m}}}
 // Independent reverse scan checker. A split may become forced under a different propagation order.
 function verifyCNF(C,r,pins=[]){let m={scans:0,lits:0,nodes:0};if(r.status==="UNKNOWN")return m;if(r.status==="SAT"){let a=new Map(r.witness);for(let c of C){m.scans++;m.lits+=c.length;A(c.some(l=>a.get(Math.abs(l))===+(l>0)),"SAT row")}A(pins.every(([v,b])=>a.get(v)===b),"SAT guard");return m}
  function go(t,p){m.nodes++;let a=new Map(p),fail=false;for(;;){let changed=false;for(let i=C.length-1;i>=0;i--){let c=C[i],u=[],sat=false;m.scans++;for(let l of c){m.lits++;let x=a.get(Math.abs(l));if(x===undefined)u.push(l);else if(x===+(l>0))sat=true}if(sat)continue;if(!u.length){fail=true;break}if(u.length===1){a.set(Math.abs(u[0]),+(u[0]>0));changed=true}}if(fail||!changed)break}if(fail)return;A(t!==null&&Array.isArray(t),"leaf");let v=t[0];if(a.has(v)){go(t[a.get(v)+1],p);return}go(t[1],[...p,[v,0]]);go(t[2],[...p,[v,1]])}go(r.tree,pins);return m}
 function validateNative(g,w){A(w.length===4*g.types.length,"native length");A(g.edges.every(([p,q,s])=>(w[p]^w[q])===s),"edge lift");A(g.types.every((t,i)=>{let a=w.slice(4*i,4*i+4);return t==="E"?a.every(x=>x===a[0]):a.reduce((s,x)=>s+x,0)===2}),"owner lift")}
 function test(g,entry,partner=false){
  let b=norm(g),early=mk(),u=up(b.C,[],early); // gauge-only or additional forced information; gauge used only in global solve.
  let rows=[],dedup=new Map(),occ=new Map(),localWords=0;
  for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){let p=[0,1,2,3].map(j=>[b.root[4*i+j],b.sign[4*i+j]]),vs=sorted(p.map(x=>x[0])),a=[];for(let w=0;w<2**vs.length;w++){localWords++;if(p.reduce((s,[v,z])=>s+(((w>>vs.indexOf(v))&1)^z),0)===2)a.push(w)}let k=vs+"|"+a;if(dedup.has(k)){dedup.get(k).owners.push(i);continue}let f={i:rows.length,p,vs,a,owners:[i]};rows.push(f);dedup.set(k,f);for(let [v] of p)occ.set(v,(occ.get(v)||0)+1)}
  let H=sorted([...occ.keys()].filter(v=>occ.get(v)>2)),HS=new Set(H),lowInc=new Map(),par=rows.map(f=>f.i);
  function find(i){while(par[i]!==i)i=par[i];return i}
  for(let f of rows)for(let v of f.vs)if(!HS.has(v)){if(lowInc.has(v))par[find(f.i)]=find(lowInc.get(v));else lowInc.set(v,f.i)}
  let groups=new Map();for(let f of rows){let i=find(f.i);if(!groups.has(i))groups.set(i,[]);groups.get(i).push(f)}
  let regs=[...groups.values()].map((F,i)=>({i,F,h:sorted(F.flatMap(f=>f.vs.filter(v=>HS.has(v)))),l:sorted(F.flatMap(f=>f.vs.filter(v=>!HS.has(v))))})),hiInc=new Map();
  for(let R of regs)for(let v of R.h){if(!hiInc.has(v))hiInc.set(v,[]);hiInc.get(v).push(R.i)}
  for(let R of regs)R.t=R.h.filter(v=>hiInc.get(v).length>1);
  // A private high coordinate may contribute no signed demand. It is still included in h and in reconstruction.
  const work={sigTransitions:0,sigCoordinateAdds:0,maxPrefix:0,lowTests:0,lowChecks:0,selector:0,localReplays:0,rankOps:0,spectralOps:0};
  const charge=()=>{if(work.sigTransitions+work.sigCoordinateAdds+work.lowTests+work.lowChecks+work.selector+work.localReplays+work.rankOps+work.spectralOps>25000000)throw Error("regional cap")};
  function projectWord(w,from,to){return to.reduce((s,v,j)=>s|(((w>>from.indexOf(v))&1)<<j),0)}
  // exact elimination of low factors, all possible union words; separate reverse-order check.
  function low(R,d,reverse=false){
   let F=R.F.map((f,i)=>{let v=f.vs.filter(x=>!HS.has(x)),a=[];for(let w=0;w<2**v.length;w++){work[reverse?"lowChecks":"lowTests"]++;if(d[i]+f.p.filter(([x])=>!HS.has(x)).reduce((s,[x,z])=>s+(((w>>v.indexOf(x))&1)^z),0)===2)a.push(w)}return {v,a}}),V=R.l.slice(),trace=[];
   while(V.length){if(F.some(f=>!f.a.length))return null;let best=null;
    for(let x of V){work.selector+=F.length;let fs=F.filter(f=>f.v.includes(x)),v=sorted(fs.flatMap(f=>f.v));if(!best||v.length<best.v.length||v.length===best.v.length&&(reverse?x>best.x:x<best.x))best={x,fs,v}}
    let {x,fs,v}=best;V=V.filter(y=>y!==x);if(!fs.length){trace.push({x,out:[],map:[[0,0]]});continue}if(v.length>10)throw Error("low bucket width cap");
    let out=v.filter(y=>y!==x),M=new Map();
    for(let w=0;w<2**v.length;w++){let ok=true;for(let f of fs){work[reverse?"lowChecks":"lowTests"]++;if(!f.a.includes(projectWord(w,v,f.v))){ok=false;break}}if(ok){let z=projectWord(w,v,out);if(!M.has(z))M.set(z,(w>>v.indexOf(x))&1)}}
    trace.push({x,out,map:[...M]});F=F.filter(f=>!fs.includes(f));F.push({v:out,a:[...M.keys()]});charge();
   }
   if(F.some(f=>!f.a.includes(0)))return null;let a=new Map();for(let s of trace.reverse()){let z=s.out.reduce((w,v,j)=>w|((a.get(v)||0)<<j),0),m=new Map(s.map);A(m.has(z),"low reconstruct");a.set(s.x,m.get(z))}return [...a]
  }
  function sig(R,reverse=false,tagged=true){
   let vars=reverse?R.h.slice().reverse():R.h.slice(),T=tagged?R.t:[],D=new Map([["", {d:R.F.map(()=>0),tag:0n,hi:[]}]]),peak=1;
   for(let v of vars){let columns=[0,1].map(bit=>R.F.map(f=>f.p.filter(([x])=>x===v).reduce((s,[x,z])=>s+(bit^z),0))),Q=new Map();
    for(let s of D.values())for(let bit=0;bit<2;bit++){work.sigTransitions++;work.sigCoordinateAdds+=s.d.length;let d=s.d.map((x,j)=>x+columns[bit][j]),j=T.indexOf(v),tag=s.tag^(j>=0&&bit?1n<<BigInt(j):0n),key=d.join(",")+"|"+tag;
     if(!Q.has(key))Q.set(key,{d,tag,hi:[...s.hi,[v,bit]]});if(Q.size>4096)throw Error("signature cap");charge()}
    D=Q;peak=Math.max(peak,D.size);work.maxPrefix=Math.max(work.maxPrefix,D.size);
   }
   return {D,peak}
  }
  function table(R){
   let {D,peak}=sig(R),rev=sig(R,true),keys=[...D.keys()].sort();if(R.h.length===0){/* empty initial key agrees */}A(JSON.stringify(keys)===JSON.stringify([...rev.D.keys()].sort()),"signature reverse");
   let supports=new Map(),untagged=new Set(),dCache=new Map(),reject=0;
   for(let [k,s] of D){let dk=s.d.join(",");untagged.add(dk);let a;if(dCache.has(dk))a=dCache.get(dk);else {a=low(R,s.d);let c=low(R,s.d,true);A((a===null)===(c===null),"independent low status");dCache.set(dk,a)}
    if(a===null){reject++;continue}let val=new Map([...s.hi,...a]);for(let f of R.F){work.localReplays++;A(f.p.reduce((sum,[x,z])=>sum+(val.get(x)^z),0)===2,"local witness")}
    if(!supports.has(s.tag.toString()))supports.set(s.tag.toString(),[...s.hi,...a]);
   }
   A(R.t.length<=12,"tag table cap");let allowed=[...supports.keys()].map(Number).sort((a,b)=>a-b);
   // exact affine dimension of tag table; all words checked, not rank-based substitution.
   let basis=new Map();for(let w of allowed){let x=w^allowed[0];while(x){work.rankOps++;let p=x&-x;if(!basis.has(p)){basis.set(p,x);break}x^=basis.get(p)}}
   return {id:R.i,owners:R.F.flatMap(f=>f.owners),h:R.h,l:R.l,t:R.t,allowed,rank:allowed.length?basis.size:null,signatures:D.size,untagged:untagged.size,peak,reject,sections:[...supports],demands:dCache.size}
  }
  // Spectral diffusion is a finite-precision proposal only. Use integer fixed-point updates.
  function orderSpectral(T){let ids=T.map(t=>t.id),adj=T.map(()=>new Map());for(let v of hiInc.keys()){let rs=hiInc.get(v);for(let i of rs)for(let j of rs)if(i!==j){adj[i].set(j,(adj[i].get(j)||0)+1);work.spectralOps++}}
   let deg=adj.map(a=>[...a.values()].reduce((s,x)=>s+x,0)),md=Math.max(1,...deg),z=ids.map(i=>Math.trunc(1000000*(2*i-ids.length+1)/Math.max(1,ids.length-1)));
   for(let t=0;t<8;t++)z=z.map((x,i)=>{let s=(2*md-deg[i])*x;for(let [j,w] of adj[i]){s+=w*z[j];work.spectralOps++}A(Number.isSafeInteger(s),"precision");return Math.trunc(s/(2*md))});
   return ids.slice().sort((i,j)=>z[i]-z[j]||i-j)
  }
  let T=regs.map(table),spec=orderSpectral(T),active=sorted(T.flatMap(t=>t.t)),gauge=active.includes(b.gauge)?b.gauge:active[0],pins0=gauge===undefined?[]:[[gauge,0]];
  // Prove global complement symmetry on unconditioned tables, no absolute bit deduction.
  for(let t of T)A(t.allowed.every(w=>t.allowed.includes(w^((1<<t.t.length)-1))),"tag gauge");
  function clauses(order){let C=[];for(let i of order){let t=T[i],S=new Set(t.allowed);for(let w=0;w<2**t.t.length;w++)if(!S.has(w))C.push(t.t.map((v,j)=>(w>>j&1)?-v:v))}return C}
  let C=clauses(T.map(t=>t.id)),Cs=clauses(spec),base=solveCNF(C,active,pins0),specArm=solveCNF(Cs,active,pins0),audit=verifyCNF(C,base,pins0),specAudit=verifyCNF(Cs,specArm,pins0);
  // Early parity/bijunctive source-derived terminal for all tables of arity <=2: complete 2SAT via reachability.
  let binary=null;
  if(C.every(c=>c.length<=2)){let adj=new Map(),vis=0;const add=(x,y)=>{if(!adj.has(x))adj.set(x,[]);adj.get(x).push(y)};for(let c of C){if(c.length===1)add(-c[0],c[0]);else if(c.length===2){add(-c[0],c[1]);add(-c[1],c[0])}}
   function path(x,y){let q=[x],seen=new Set(q),p=new Map();for(let i=0;i<q.length;i++){let u=q[i];if(u===y){let z=[y];while(z.at(-1)!==x)z.push(p.get(z.at(-1)));return z.reverse()}for(let v of adj.get(u)||[]){vis++;if(!seen.has(v)){seen.add(v);q.push(v);p.set(v,u)}}}return null}
   binary=C.some(c=>!c.length)?{status:"UNSAT",empty:true,vis}:null;
   if(!binary)for(let v of active){let p=path(v,-v),q=path(-v,v);if(p&&q){A([...p.slice(1).map((x,i)=>[p[i],x]),...q.slice(1).map((x,i)=>[q[i],x])].every(([x,y])=>C.some(c=>c.length===1?c[0]===y&&x===-y:c.length===2&&(c[0]===-x&&c[1]===y||c[1]===-x&&c[0]===y))),"path audit");binary={status:"UNSAT",p,q,vis};break}}
   if(!binary)binary={status:"SAT",vis};A(binary.status===base.status,"2SAT comparison")
  }
  let witness=null;
  if(base.status==="SAT"){let a=new Map(base.witness);for(let t of T){let w=t.t.reduce((s,v,j)=>s|((a.get(v)||0)<<j),0),section=new Map(t.sections).get(String(w));A(section,"missing section");for(let [v,z] of section){A(!a.has(v)||a.get(v)===z,"external tag mismatch");a.set(v,z)}}witness=b.root.map((v,i)=>(a.get(v)||0)^b.sign[i]);validateNative(g,witness)}
  let peerReplay=null;
  if(partner){let P=JSON.parse(data.peer).results.find(r=>r.id==="RANDOM-3CNF-40"),p=P.arms[0].r;A(P.instance_id===entry.instance_id&&P.N===entry.N_bits,"peer instance");let matched=0,words=0,removed=0;
   for(let f of p.blocks){let t=T.find(t=>t.owners.includes(f.owners[0])&&t.owners.includes(f.owners[1]));A(t,"peer owner map");let map=f.b.map(v=>v+1);A(map.every(v=>t.t.includes(v))&&map.length===t.t.length,"peer carrier map");let allowed=new Set(t.allowed.map(w=>map.reduce((s,v,j)=>s|(((w>>t.t.indexOf(v))&1)<<j),0)));for(let w of f.support){words++;A(allowed.has(w),"peer unsupported word")}removed+=allowed.size-f.support.length;matched++}
   peerReplay={parent:"CERT-v1:sha256:8e569795454c6b95742396f470db4a1c2923ebde206f1028e3c6d63b21d6ac77",matched,words,removed,scope:"retained support containment only; not independent verification of deleted words; no import"};
  }
  let original=solveCNF(b.C,sorted(b.C.flat().map(Math.abs))),origCheck=verifyCNF(b.C,original);
  return {entry,guard_id:"EMPTY",residual_id:"ROOT",original_ids:{vertices:[0,g.types.length-1],ports:[0,4*g.types.length-1],edges:[0,g.edges.length-1]},parents:[],normalization:{vis:b.vis,localWords,owners:rows.length,high:H.length,low:occ.size-H.length,early,earlyConflict:!!u.conflict,units:u.A?[...u.A]:[],gauge:b.gauge,rootMapSha:sha(enc([b.root,b.sign]))},regions:T,maxLocalHigh:Math.max(0,...T.map(t=>t.h.length)),maxTags:Math.max(0,...T.map(t=>t.t.length)),maxSignatures:Math.max(0,...T.map(t=>t.signatures)),maxDemand:Math.max(0,...T.map(t=>t.demands)),maxRank:Math.max(0,...T.map(t=>t.rank||0)),work,gauge,pins0,chartSha:sha(enc(T.map(({id,t,allowed})=>({id,t,allowed})))),base,specArm,audit,specAudit,binary,witness,original,origCheck,peerReplay};
 }
 const reg=JSON.parse(data.registry),cor=JSON.parse(data.corpus),out=[];
 for(let alias of ["JOINT-24","RANDOM-3CNF-40"]){let s=cor.instances.find(x=>x.id===alias),r=reg.instances.find(x=>x.alias==="EB-"+alias),g=compile(s),raw=enc(g.network);A(sha(raw)===r.sha256&&raw.length*8===r.N_bits&&sha(enc(g.source_map))===r.source_map_sha256&&sha(s.dimacs)===r.source_cnf.sha256&&s.dimacs.length*8===r.source_cnf.N_bits,"root auth");let a=test(g.network,r,alias==="RANDOM-3CNF-40");let C=s.dimacs.trim().split("\n").slice(1).map(l=>canon(l.trim().split(/\s+/).map(Number).slice(0,-1))),cnf=solveCNF(C,sorted(C.flat().map(Math.abs)));a.cnf={source:r.source_cnf,decision:cnf,check:verifyCNF(C,cnf)};out.push(a)}
 for(let kind of ["small","large"])for(let k of [4,16,64])for(let no of [false,true]){let g=make(k,kind,no),raw=enc(g),digest=sha(raw),alias="EB-TAG-"+kind.toUpperCase()+"-"+k+"-"+(no?"NO":"YES"),entry={problem_id:"STRICT-EB4-v1",alias,short_id:alias+"@"+digest.slice(0,12),instance_id:"STRICT-EB4-v1:sha256:"+digest,sha256:digest,N_bits:raw.length*8,vertices:g.types.length,edges:g.edges.length,generator:{kind,k,no}};let a=test(g,entry);A(a.base.status===(no?"UNSAT":"SAT"),"control decision "+alias);out.push(a)}
 return out;
};
console.log(JSON.stringify(run(data,pins)));
