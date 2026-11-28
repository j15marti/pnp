const pins={
  "compiler": [
    "research/coordination/shared-eb-2026-11-27/compile.js",
    "21b9d53fb8166c819b24e708656c742cd3c24f10"
  ],
  "corpus": [
    "research/coordination/shared-unsat-2026-11-27/benchmarks.json",
    "e315349cd6c1fe3fa696504859f28312f6aab69a"
  ],
  "reg": [
    "research/coordination/shared-eb-2026-11-27/instance-registry-v1.json",
    "0c14cdc57925788cf7a451dcd5aa171dce860f2c"
  ],
  "chart": [
    "research/proof-spine-2026-11-26/algebraic-geometric-closure/2026-11-27_1552_T2_hall_syzygy/native-chart.js",
    "52cae4a54513a67dd9468c7e3ee597cf317d67a3"
  ],
  "hash": [
    "research/proof-spine-2026-11-26/closure-finite-groups/2026-11-27_1800_T3_cross_scope/owner-cert.js",
    "faf453592a9c63182fe941dd79d4ef62ba606cef"
  ],
  "prior": [
    "research/proof-spine-2026-11-26/closure-finite-groups/2026-11-27_2116_T3_root_orbit_transport/root-orbit.js",
    "fd9412aa76e4175eab233e4b8bc8ceedacd69899"
  ],
  "joint": [
    "research/hcl201/synthesis/2026-11-27_T4_gauge_factorial/JOINT-24.cert.json",
    "eb3eb5f2098fbfa73cd11540ba270ac997438f78"
  ],
  "random": [
    "research/hcl201/synthesis/2026-11-27_T4_gauge_factorial/RANDOM-3CNF-40.cert.json",
    "f96bea02c40c7545eb32c7fd5ac37afac7e436e8"
  ]
};
const run=async function(d,pins,peerLoader){
const sha=new Function(d.hash.slice(0,d.hash.indexOf("function quotient"))+";return sha")(),compile=new Function(d.compiler.slice(d.compiler.indexOf("function compile"),d.compiler.indexOf("function auditLocal"))+";return compile")(),{project,verifyProjection,adapter,solve,replay}=new Function(d.chart.slice(d.chart.indexOf("const key="),d.chart.indexOf("function checkHall"))+";return {project,verifyProjection,adapter,solve,replay}")();
const key=c=>[...c].sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b).join(","),enc=x=>JSON.stringify(x)+"\n",ck=(x,m)=>{if(!x)throw Error(m)};
const {up,rup,lanes}=new Function("const key="+key.toString()+";"+d.prior.slice(d.prior.indexOf("function up("),d.prior.indexOf("const mono="))+";return {up,rup,lanes}")();
ck(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha");
let events={},total=0;function tick(k,n=1){events[k]=(events[k]||0)+n;total+=n;if(total>10000000)throw Error("event cap")}
function basis(rows){let B=new Map();for(let x of rows)while(x){tick("rankTests");let k=x.toString(2).length-1;if(!B.has(k)){B.set(k,x);break}x^=B.get(k)}return B}
function par(x){let z=0;while(x){z^=1;x&=x-1}return z}
function dot(a,b){let x=a&b,z=0;while(x){z^=1;x&=x-1n}return z}
function nullspace(B,n){let piv=[...B].sort((a,b)=>a[0]-b[0]),out=[];for(let i=0;i<n;i++)if(!B.has(i)){let z=1n<<BigInt(i);for(let [k,b] of piv){tick("nullspaceTests");if(dot(z,b))z^=1n<<BigInt(k)}out.push(z)}return out}
function restrict(raw,init){let A=new Map(init),f=raw.map(q=>({...q,s:q.s.slice(),a:q.a.slice()})),rounds=0;while(true){let changed=false;rounds++;for(let q of f){q.a=q.a.filter(w=>{tick("closureRows");return q.s.every((v,i)=>!A.has(v)||A.get(v)===(w>>i&1))});if(!q.a.length)return {conflict:true,rounds,pins:[...A],f:[]};for(let i=0;i<q.s.length;i++){let v=q.s[i],b=q.a[0]>>i&1;if(!A.has(v)&&q.a.every(w=>(w>>i&1)===b)){A.set(v,b);changed=true}}}if(!changed)break}
let M=new Map();for(let q of f){let s=q.s.filter(v=>!A.has(v)),a=[...new Set(q.a.map(w=>s.reduce((m,v,j)=>m|((w>>q.s.indexOf(v)&1)<<j),0)))].sort((x,y)=>x-y);if(!s.length)continue;let k=JSON.stringify([s,a]);if(!M.has(k))M.set(k,{s,a,B:q.B.slice()});else M.get(k).B.push(...q.B)}return {conflict:false,rounds,pins:[...A],f:[...M.values()]}}
function analyze(G,p,R){if(R.conflict)return {conflict:true};let F=R.f,V=[...new Set(F.flatMap(f=>f.s))].sort((a,b)=>a-b),ix=new Map(V.map((v,i)=>[v,i])),n=V.length,bit=v=>1n<<BigInt(ix.get(v)),A=[],P=[],occ=new Map(),periods=[],localRank=0,repeat=0;for(let f of F){let v=f.B[0];for(let j=0;j<4;j++){let x=p.root[4*v+j];if(f.s.includes(x))occ.set(x,(occ.get(x)||0)+1)}if(new Set([0,1,2,3].map(j=>p.root[4*v+j])).size<4)repeat++;
let direct=f.a.map(w=>w^f.a[0]).filter(h=>f.a.every(w=>{tick("periodMembership");return f.a.includes(w^h)}));periods.push(direct);let chars=[];for(let c=1;c<2**f.s.length;c++){let sum=0;for(let w of f.a){sum+=par(c&w)?-1:1;tick("characterProducts")}let z=f.s.reduce((z,v,i)=>z^((c>>i&1)?bit(v):0n),0n);if(sum){chars.push(c);P.push(z)}if(Math.abs(sum)===f.a.length)A.push([z,Number(sum<0)])}ck(f.a.map(w=>w^f.a[0]).filter(h=>chars.every(c=>!par(c&h))).join()===direct.join(),"spectral");localRank+=Math.log2(direct.length)}
let hi=V.filter(v=>(occ.get(v)||0)>2),hm=hi.reduce((z,v)=>z|bit(v),0n),lm=((1n<<BigInt(n))-1n)^hm;let AB=basis(A.map(([a,b])=>(a<<1n)|BigInt(b))),AR=basis(A.map(([a])=>a)),AL=basis(A.map(([a])=>a&lm)),PB=basis(P),PL=basis(P.map(a=>a&lm));let h=hi.length-AR.size+AL.size,hPeriod=hi.length-PB.size+PL.size,global=nullspace(PB,n),projected=basis(global.map(z=>z&hm));ck(projected.size===hPeriod,"high period projection");for(let z of global)for(let i=0;i<F.length;i++){let t=F[i].s.reduce((x,v,j)=>x|((z&bit(v)?1:0)<<j),0);tick("liftChecks");ck(periods[i].includes(t),"lift")}
let occS=new Map(),coord=0,cols=F.map(f=>f.s.map(()=>0n));F.forEach((f,i)=>f.s.forEach((v,j)=>{if(!occS.has(v))occS.set(v,[]);occS.get(v).push([i,j])}));for(let O of occS.values())for(let [i,j] of O.slice(1)){let [a,b]=O[0],x=1n<<BigInt(coord++);cols[a][b]^=x;cols[i][j]^=x}
let D=F.map((f,i)=>[...new Set(f.a.map(w=>cols[i].reduce((z,b,j)=>z^((w>>j&1)?b:0n),0n)))]),S=D.map(d=>d.map(w=>w^d[0])),K=D.map(d=>d.map(w=>w^d[0]).filter(h=>d.every(w=>{tick("syndromePeriodTests");return d.includes(w^h)}))),kb=[...basis(K.flat()).values()],r=basis(S.flat()).size,cuts=[];for(let k of [Math.floor(F.length/4),Math.floor(F.length/2),Math.floor(F.length*3/4)]){let u=S.slice(0,k).flat(),v=S.slice(k).flat(),ru=basis(u).size,rv=basis(v).size,ruh=basis([...u,...kb]).size,rvh=basis([...v,...kb]).size,w=ru+rv-r,wq=ruh+rvh-r-kb.length;ck(wq<=w&&wq>=0,"cut");cuts.push({k,w,wq,loss:w-wq})}
return {owners:F.length,carriers:n,physicalOccurrences:[...occ.values()].reduce((a,b)=>a+b,0),repeatedOwnerCarriers:repeat,highCount:hi.length,highIds:hi,affineRank:AR.size,projectedEquationRank:AR.size-AL.size,projectedHighDimension:h,affineConflict:AB.size!==AR.size,globalPeriodDimension:global.length,projectedGlobalPeriodDimension:hPeriod,highDimensionAfterSafeGauge:h-hPeriod,gaugePins:[...projected.keys()].map(i=>V[i]),globalPeriodGenerators:global.map(z=>V.filter((v,i)=>z>>BigInt(i)&1n)),localPeriodDimensionSum:localRank,syndromeCoords:coord,syndromeRank:r,syndromePeriodRank:kb.length,cuts}}
function feedback(F){let V=[...new Set(F.flat().map(Math.abs))].sort((a,b)=>a-b),out=[];for(let mode of ["baseline","table","residue"]){let visits=0,ties=0,ends=[];function score(A){let bad=0,zero=0;for(let c of F){let k=0,s=0;for(let l of c){visits++;if(A.get(Math.abs(l))===Number(l>0)){k++;s+=l>0?1:-1}}if(!k)bad++;else if(mode==="residue"&&(s%3+3)%3===0)zero++}return [bad,zero]}for(let init of [0,1]){let A=new Map(V.map(v=>[v,init])),cur=score(A);for(let i=0;i<8;i++){let best=[];for(let v of V){A.set(v,A.get(v)^1);let q=score(A);A.set(v,A.get(v)^1);if(q[0]<cur[0]&&(!best.length||q[0]<=best[0][1][0])){if(best.length&&q[0]<best[0][1][0])best=[];best.push([v,q])}}if(!best.length)break;let b=mode==="residue"?best.slice().sort((a,b)=>a[1][1]-b[1][1]||a[0]-b[0])[0]:best[0];ties+=Number(b[0]!==best[0][0]);A.set(b[0],A.get(b[0])^1);cur=b[1]}ends.push(cur[0])}tick("feedbackLiteralVisits",visits);out.push({mode,visits,ties,ends})}return out}
let B=[],out=[];for(let name of ["JOINT-24","RANDOM-3CNF-40"]){events={};total=0;let x=JSON.parse(d.corpus).instances.find(z=>z.id===name),ref=JSON.parse(d.reg).instances.find(z=>z.alias==="EB-"+name),G=compile(x);ck(sha(enc(G.network))===ref.sha256&&enc(G.network).length*8===ref.N_bits&&sha(x.dimacs)===ref.source_cnf.sha256&&x.dimacs.length*8===ref.source_cnf.N_bits&&sha(enc(G.source_map))===ref.source_map_sha256,"auth");let p=project(G.network),projection=verifyProjection(G.network,p),F=p.clauses,chartHash=sha(enc({anchor:p.anchor,clauses:p.clauses,raw:p.raw,cond:p.cond,steps:p.steps,final:p.final})),mapHash=sha(enc({root:p.root,phase:p.phase})),gid="GUARD-v1:sha256:"+sha(enc(["PNP-GUARD-v1",ref.instance_id,"EB-PORT-PINS-v1",sha(enc([[p.anchor,0]]))])),rid="RESIDUAL-v1:sha256:"+sha(enc(["PNP-RESIDUAL-v1",ref.instance_id,gid,"EB-CHART-SYZYGY-v1",chartHash,mapHash]));let R=restrict(p.raw,[]),a=analyze(G.network,p,R),Rg=restrict(p.raw,[[p.anchor,0]]),g=analyze(G.network,p,Rg);let L=lanes(G.network,p,F),stand=solve(F),sc=replay(F,stand.tree),ad=adapter(p,G,x.dimacs,x.nvars),ce=up(ad.orig),cnf=solve(ad.orig),cc=replay(ad.orig,cnf.tree);B.push({name,ref,G,p,F,chartHash,mapHash,gid,rid,a,g,rootPins:R.pins,gaugePins:Rg.pins,projection,L,stand:{nodes:stand.nodes,work:stand.work,check:sc},cnf:{early:ce,nodes:cnf.nodes,work:cnf.work,check:cc},events:{...events}})}
let peers=await peerLoader();for(let b of B){events={};total=0;let raw=peers[b.name==="JOINT-24"?"joint":"random"],P=JSON.parse(raw);ck(P.instance_id===b.ref.instance_id&&P.internal_guard===b.gid&&P.internal_residual===b.rid&&P.chartHash===b.chartHash&&P.mapHash===b.mapHash,"peer identity");let seeds=[];for(let c of P.proof){if(!c.includes(P.anchor))break;let q=c.filter(l=>l!==P.anchor);if(!q.length)break;seeds.push(q)}let sr=rup(b.F,seeds);ck(sr.ok,"RUP");let units=seeds.filter(c=>c.length===1).slice(0,5).map(c=>c[0]),arm=us=>{let R=restrict(b.p.raw,[[b.p.anchor,0],...us.map(l=>[Math.abs(l)-1,Number(l>0)])]);return {pins:R.pins,analysis:analyze(b.G.network,b.p,R)}};let seeded=arm(units),abl=units.map((u,i)=>({removed:u,...arm(units.filter((_,j)=>i!==j))}));let FF=[...b.F,...units.map(u=>[u])],cl=up(FF),fb=cl.conflict?{stage:"unreachable"}:feedback(FF),hy=solve(FF),hc=replay(FF,hy.tree);let cert={format:"T3-CUT-HIGH-PERIOD-v1",problem_id:"STRICT-EB4-v1",instance:b.ref.short_id,instance_id:b.ref.instance_id,original_N_bits:b.ref.N_bits,source_pins:pins,guard_id:b.gid,residual_id:b.rid,chartHash:b.chartHash,mapHash:b.mapHash,original_ids:{vertices:[0,b.ref.vertices-1],ports:[0,b.ref.vertices*4-1],edges:[0,b.ref.edges-1]},parent_certificate_ids:["CERT-v1:sha256:"+sha(raw)],root:{guard:"EMPTY",residual:"ROOT",parents:[],pins:b.rootPins,analysis:b.a},gauged:{pins:b.gaugePins,analysis:b.g},units,seeded,abl};out.push({cert,certificate_id:"CERT-v1:sha256:"+sha(enc(cert)),projection:b.projection,projectCost:b.p.cost,lanes:b.L,stand:b.stand,cnf:b.cnf,peerReplay:sr,hybrid:{nodes:hy.nodes,work:hy.work,check:hc},fb,sourceEvents:b.events,hybridEvents:{...events}})}
return {out,execution:"serial, event proxies, not full bit clock; no interval matching calls or full width-four feedback or SAT controls; no reference proof used for standalone"}};
const fs=require('node:fs');const load=async ks=>Object.fromEntries(ks.map(k=>[k,fs.readFileSync(k+'.txt','utf8')]));(async()=>console.log(JSON.stringify(await run(await load(['compiler','corpus','reg','chart','hash','prior']),pins,()=>load(['joint','random'])),null,2)))().catch(e=>{console.error(e);process.exitCode=1});
