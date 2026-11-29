
function run(input) {
 const A=new Function(input.runner+"\nreturn {sha,experiment,chart,acquire,replay,lift,feedback};")();
 const compile=new Function(input.compiler.slice(input.compiler.indexOf("function compile"),input.compiler.indexOf("function auditLocal"))+"\nreturn compile;")();
 const FB=new Function(input.feedback.split("module.exports")[0]+"\nreturn feedback;")();
 const R=JSON.parse(input.registry), B=JSON.parse(input.corpus);
 const bytes=o=>JSON.stringify(o)+"\n", sha=o=>A.sha(bytes(o));
 if(A.sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
 function intersect(a,b){return a.filter(v=>b.includes(v))}
 function proj(w,positions){let k=0;positions.forEach((p,j)=>{k|=((w>>p)&1)<<j});return k}
 function setup(C){
  let F=C.F.map(f=>({v:f.v.slice(),a:f.a.slice(),owners:f.owners})),groups=new Map(),pairs=[],comparisons=0;
  for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){comparisons++;let s=intersect(F[i].v,F[j].v);if(!s.length)continue;let key=s.join(",");pairs.push({s,ids:[i,j]});if(!groups.has(key))groups.set(key,{s,ids:[]})}
  let all=[...groups.values()].sort((a,b)=>b.s.length-a.s.length||a.s.join(",").localeCompare(b.s.join(",")));
  let incidence=0;
  for(const H of all)for(let i=0;i<F.length;i++){incidence++;if(H.s.every(v=>F[i].v.includes(v)))H.ids.push(i)}
  let chosen=[],checks=0;
  for(const H of all){
   let P=new Map(H.ids.map(i=>[i,i]));function root(i){while(P.get(i)!==i)i=P.get(i);return i}
   for(const T of chosen){checks++;if(!H.s.every(v=>T.s.includes(v)))continue;for(let k=1;k<T.ids.length;k++){checks++;P.set(root(T.ids[k]),root(T.ids[0]))}}
   if(new Set(H.ids.map(root)).size>1)chosen.push(H);
  }
  // Independently check coverage for every original overlap pair, through retained superscope hubs.
  let validation=0;
  for(const {s,ids:[i,j]} of pairs){let seen=new Set([i]),change=true;while(change&&!seen.has(j)){change=false;for(const H of chosen){validation++;if(s.every(v=>H.s.includes(v))&&H.ids.some(k=>seen.has(k)))for(const k of H.ids)if(!seen.has(k)){seen.add(k);change=true}}}if(!seen.has(j))throw Error("hub coverage")}
  return {F,pairs,all,chosen,comparisons,incidence,checks,validation};
 }
 function closure(F,groups,reverse=false,pins=[],cap=1800000){
  let rows=F.map(f=>f.a.slice()),visits=0,deleted=0,passes=0,peakWords=rows.reduce((s,a)=>s+a.length,0);
  function t(n=1){visits+=n;if(visits>cap)throw Error("CAP")}
  try{
   for(let i=0;i<F.length;i++)rows[i]=rows[i].filter(w=>{for(let [v,b] of pins){t();let p=F[i].v.indexOf(v);if(p>=0&&((w>>p)&1)!==b){deleted++;return false}}return true});
   if(rows.some(a=>!a.length))return {status:"UNSAT",visits,deleted,passes,rows};
   let change=true;while(change){change=false;passes++;
    for(const H of reverse?groups.slice().reverse():groups){
      let shared=null;const positions=H.ids.map(i=>H.s.map(v=>F[i].v.indexOf(v)));
      for(let q=0;q<H.ids.length;q++){let i=H.ids[q],keys=new Set();for(let w of rows[i]){t(1+H.s.length);keys.add(proj(w,positions[q]))}shared=shared===null?keys:new Set([...shared].filter(k=>{t();return keys.has(k)}))}
      if(!shared.size)return {status:"UNSAT",visits,deleted,passes,rows};
      for(let q=0;q<H.ids.length;q++){let i=H.ids[q],old=rows[i];rows[i]=old.filter(w=>{t(1+H.s.length);return shared.has(proj(w,positions[q]))});if(rows[i].length<old.length){deleted+=old.length-rows[i].length;change=true}}
    }
   }return {status:"FIXED",visits,deleted,passes,rows,peakWords};
  }catch(e){if(e.message!=="CAP")throw e;return {status:"UNKNOWN-cap",visits,deleted,passes}}
 }
 function affine(F,rows,h,cap=1500000){
  let M=new Map(),eq=[],events=0,checked=0,solutions=0,parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
  const t=(k=1)=>{events+=k;if(events>cap)throw Error("CAP")};
  try{
   for(let i=0;i<F.length;i++){let S=F[i].v,a=rows[i];if(!a.length)return {status:"UNSAT-empty",events};for(let m=1;m<2**S.length;m++){let b=parity(a[0]&m),ok=true;for(const w of a){t();if(parity(w&m)!==b){ok=false;break}}if(!ok)continue;let v=0n;S.forEach((x,j)=>{if((m>>j)&1)v|=1n<<BigInt(x)});let original=v,c=b;while(v){t();let p=v&-v;if(!M.has(p)){M.set(p,[v,c]);eq.push([i,m,b]);break}let [w,d]=M.get(p);v^=w;c^=d}if(!v&&c)return {status:"UNSAT-affine",rank:M.size,events,eq,contradiction:[i,m,b]}}}
   let free=Array.from({length:h},(_,i)=>i).filter(i=>!M.has(1n<<BigInt(i))),r=free.length;
   if(r>14)return {status:"UNKNOWN-dimension",rank:M.size,r,events,eq};
   let piv=[...M].sort((a,b)=>a[0]>b[0]?-1:1);
   for(let k=0;k<2**r;k++){let x=0n;free.forEach((v,j)=>{if((k>>j)&1)x|=1n<<BigInt(v)});for(let [p,[v,b]] of piv){t();let y=x&v,c=0;while(y){t();y&=y-1n;c^=1}if(c!==b)x|=p}
    checked++;let good=true;for(let i=0;i<F.length;i++){t(1+F[i].v.length);let w=F[i].v.reduce((s,v,j)=>s|(Number((x>>BigInt(v))&1n)<<j),0);if(!rows[i].includes(w)){good=false;break}}if(good){solutions++;return {status:"SAT-chart",rank:M.size,r,events,eq,checked,word:x.toString()}}
   }return {status:"UNSAT-enumerated",rank:M.size,r,events,eq,checked};
  }catch(e){if(e.message!=="CAP")throw e;return {status:"UNKNOWN-cap",rank:M.size,events,checked}}
 }
 function ids(e,C,id){
  let guard=[[10,0]],gsha=sha(guard),gid="GUARD-v1:sha256:"+sha(["PNP-GUARD-v1",id,"EB-PORT-PINS-v1",gsha]),chartsha=sha(C),mapsha=sha({root:e.root,sign:e.sign,tables:e.P.tables}),res="RESIDUAL-v1:sha256:"+sha(["PNP-RESIDUAL-v1",id,gid,"T4-INCIDENT-CHART-v1",chartsha,mapsha]);
  return {guard,guard_artifact_sha256:gsha,guard_id:gid,chart_sha256:chartsha,reconstruction_sha256:mapsha,residual_id:res};
 }
 let out=[];
 for(const name of ["JOINT-24","RANDOM-3CNF-40","SAT-CONTROL"]){
  const I=name==="SAT-CONTROL"?{nvars:4,dimacs:"p cnf 4 4\n1 2 3 0\n1 -2 4 0\n-1 3 4 0\n2 3 -4 0\n"}:B.instances.find(x=>x.id===name);
  let G=compile(I),s=bytes(G.network),hash=A.sha(s),N=s.length*8,cnf=A.sha(I.dimacs),map=sha(G.source_map),r=R.instances.find(x=>x.alias==="EB-"+name);
  if(r&&(hash!==r.sha256||N!==r.N_bits||cnf!==r.source_cnf.sha256||map!==r.source_map_sha256))throw Error("auth "+name);
  let e=A.experiment(G.network);if(e.P.decision!=="EXACT")throw Error("projection");
  const C=A.chart(e,10,0),id="STRICT-EB4-v1:sha256:"+hash, inner=ids(e,C,id);
  let Q=setup(C),base=closure(Q.F,Q.pairs,true),all=closure(Q.F,Q.all),sparse=closure(Q.F,Q.chosen);
  if([base,all,sparse].some(x=>x.status==="UNKNOWN-cap"))throw Error("root cap");
  if(base.status!==all.status||base.status!==sparse.status||(base.status==="FIXED"&&(bytes(base.rows)!==bytes(all.rows)||bytes(base.rows)!==bytes(sparse.rows))))throw Error("hub disagreement");
  let aff0=affine(Q.F,Q.F.map(f=>f.a),C.ids.length),aff1=affine(Q.F,sparse.rows,C.ids.length);
  // Check independent row closure before using affine deductions; verify terminal on original chart via independent uncompressed row checks.
  let affReplay=base.status==="FIXED"?affine(Q.F,base.rows,C.ids.length):null;
  if(affReplay&&affReplay.status!==aff1.status)throw Error("affine replay disagreement");
  let arms={};for(const mode of ["ranked","cached"])arms[mode]=A.acquire(C,mode,1600000);
  let check=arms.ranked.status==="UNSAT"?A.replay(C,arms.ranked.L.map(p=>[p]),-1,1600000):null;
  if(check&&check.status!=="UNSAT")throw Error("source proof replay");
  let pchecks={};
  for(const key of name==="JOINT-24"?["peer11","peer13"]:name==="RANDOM-3CNF-40"?["peer33","peer22"]:[]){
    let j=JSON.parse(input[key]);if(j.instance_id!==id||j.original_N_bits!==N||bytes(j.internal_guard??j.inner?.guard)!==bytes([[10,0]]))throw Error("peer guard");
    const ep=(j.forbidden_pairs??j.proof.admissions.map(([a,b,w])=>[[a,w&1],[b,w>>1]])).map(p=>[p]);
    let full=A.replay(C,ep,-1,1600000),first=A.replay(C,ep,0,700000),last=A.replay(C,ep,ep.length-1,700000);
    pchecks[key]={certificate_sha256:A.sha(input[key]),length:ep.length,full,first,last};
  }
  // Matched conditional probes on highest-incidence pairs (source-only, deterministic).
  let freq=C.ids.map((_,i)=>Q.F.filter(f=>f.v.includes(i)).length),ord=[];
  for(let i=0;i<C.ids.length;i++)for(let j=i+1;j<C.ids.length;j++)ord.push([i,j,Q.F.filter(f=>f.v.includes(i)&&f.v.includes(j)).length,freq[i]+freq[j]]);
  ord.sort((a,b)=>b[2]-a[2]||b[3]-a[3]||a[0]-b[0]||a[1]-b[1]);
  let probes=[];for(const [i,j] of ord.slice(0,2))for(let w=0;w<4;w++){let pin=[[i,w&1],[j,w>>1]],a=closure(Q.F,Q.pairs,true,pin,300000),b=closure(Q.F,Q.chosen,false,pin,300000);if(a.status==="FIXED"&&b.status==="FIXED"&&bytes(a.rows)!==bytes(b.rows))throw Error("probe disagreement");if(a.status!=="UNKNOWN-cap"&&b.status!=="UNKNOWN-cap"&&a.status!==b.status)throw Error("probe status");probes.push({pins:[[C.ids[i],w&1],[C.ids[j],w>>1]],dense:a.status,hub:b.status,denseEvents:a.visits,hubEvents:b.visits})}
  let sat=name==="SAT-CONTROL"?A.lift(e,C,G.network):null;if(name==="SAT-CONTROL"&&(!sat||Object.values(arms).some(x=>x.status==="UNSAT")||aff1.status.startsWith("UNSAT")))throw Error("false NO");
  let feedback=[];for(let width of [2,4])for(let mode of ["base","flip","deduction","table","residue"])feedback.push(FB(I,mode,width));
  let summarize=x=>({status:x.status,visits:x.visits,deleted:x.deleted,passes:x.passes,hash:x.rows?sha(x.rows):null});
  out.push({name,problem_id:"STRICT-EB4-v1",instance:"EB-"+name+"@"+hash.slice(0,12),instance_id:id,original_N_bits:N,source_pin:{registry:"0c14cdc57925788cf7a451dcd5aa171dce860f2c",compiler:"21b9d53fb8166c819b24e708656c742cd3c24f10",corpus:"e315349cd6c1fe3fa696504859f28312f6aab69a",...(name==="SAT-CONTROL"?{dimacs:I.dimacs}:{})},guard_id:"EMPTY",residual_id:"ROOT",inner,original_ids:{vertices:[0,G.network.types.length-1],ports:[0,G.network.types.length*4-1],edges:[0,G.network.edges.length-1]},parents:[],cnf,map,projection:e.work,forced:e.forced,high:e.P.high,regions:e.P.components,chart:C,overlaps:{pairs:Q.pairs.length,all:Q.all.length,chosen:Q.chosen.length,pairInc:2*Q.pairs.length,allInc:Q.all.reduce((s,h)=>s+h.ids.length,0),chosenInc:Q.chosen.reduce((s,h)=>s+h.ids.length,0),comparisons:Q.comparisons,membershipTests:Q.incidence,connectivityChecks:Q.checks,validation:Q.validation,selected:Q.chosen},dense:summarize(base),all:summarize(all),hub:summarize(sparse),affineOriginal:aff0,affineAfterHub:aff1,affineReplay:affReplay,arms,check,peerReplay:pchecks,probes,sat,feedback,scope:"Finite fixed-chart comparison; source chart gauge chosen as matched port10; serial per-arm event caps, not complete aggregate bit cost. No universal coverage."});
 }
 return out;
}

module.exports={run};
// Exact UTF-8 input files keyed by:
// {"runner":["research/hcl201/synthesis/2026-11-28_1115_T4_incident_cache/runner.js","dda67f5b1e677736585a3e0227e9eedde85ffdec"],"compiler":["research/coordination/shared-eb-2026-11-27/compile.js","21b9d53fb8166c819b24e708656c742cd3c24f10"],"corpus":["research/coordination/shared-unsat-2026-11-27/benchmarks.json","e315349cd6c1fe3fa696504859f28312f6aab69a"],"registry":["research/coordination/shared-eb-2026-11-27/instance-registry-v1.json","0c14cdc57925788cf7a451dcd5aa171dce860f2c"],"peer11":["research/coordination/2026-11-28_1100_UCAC_review/JOINT-24.source-fused.cert.json","11d6a2806c3d543a63b9488dc7e2e4c51ee7aec4"],"peer13":["research/proof-spine-2026-11-26/closure-proof-synthesis/2026-11-28_1029_X01_47/joint.47.pruned.cert.json","eb452dcb91a1ea47befd94dfbc062c03381a1ec3"],"peer33":["research/proof-spine-2026-11-26/closure-proof-synthesis/2026-11-28_1029_X01_47/random.47.pruned.cert.json","2166e1fd739881eb78d442cf6a906bbf25779121"],"peer22":["research/hcl201/guarded-dag/2026-11-28_T4_fused_bitset/RANDOM-3CNF-40.cert.json","9c64e4e7fa49e1fdef4da594bec33b34425bd11a"],"feedback":["research/hcl201/matching/2026-11-28_1108_T1_guard_bitset/feedback.js","b7ceb71879d425df67199efde896fbcc51f1435b"]}
