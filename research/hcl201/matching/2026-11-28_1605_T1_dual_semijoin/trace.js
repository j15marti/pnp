
function traced(F,h,guard,W){
 let Q=buildHub(F,h,W,"hub"),D=Q.full.slice(),why=Q.F.map(f=>f.a.map(()=>-2)),log=[],deps=[],queue=Q.E.map((_,i)=>i),inq=new Uint8Array(Q.E.length).fill(1),head=0;
 const tick=n=>{W.probe+=n;if(W.probe+W.index>W.cap)throw Error("CAP")};
 function put(e){if(!inq[e]){inq[e]=1;queue.push(e)}}
 function remove(i,m,id){m&=D[i];if(!m)return false;for(let j=0;j<Q.F[i].a.length;j++)if(m>>BigInt(j)&1n){why[i][j]=id;tick(1)}D[i]&=~m;for(let e of Q.adj[i])put(e);return !D[i]}
 function finish(i){let need=new Set(),todo=why[i].slice();while(todo.length){let j=todo.pop();tick(1);if(j===-1)continue;if(j<0)throw Error("missing parent");if(!need.has(j)){need.add(j);todo.push(...deps[j])}}return {empty:i,steps:log.filter((_,j)=>need.has(j)),rawSteps:log.length,rawDeleted:why.reduce((s,a)=>s+a.filter(v=>v!==-2).length,0)}}
 for(let [v,b] of guard){let i=Q.m+v;if(remove(i,D[i]&~Q.pins[i][0][b],-1))return finish(i)}
 for(let i=0;i<D.length;i++)if(!D[i])return finish(i);
 while(head<queue.length){let e=Q.E[queue[head++]];inq[queue[head-1]]=0;let {i,j,g}=e;let I=Q.F[i].v.filter(v=>Q.F[j].v.includes(v)),positions=[I.map(v=>Q.F[i].v.indexOf(v)),I.map(v=>Q.F[j].v.indexOf(v))];
 for(let [mi,mj] of g){tick(2);let ai=D[i]&mi,aj=D[j]&mj;if(Boolean(ai)===Boolean(aj))continue;let t=ai?i:j,s=ai?j:i,mt=ai?mi:mj,ms=ai?mj:mi,pos=ai?positions[0]:positions[1],w=Q.F[t].a.find((_,k)=>Boolean(mt>>BigInt(k)&1n));let key=pos.reduce((z,k,b)=>z|((w>>k&1)<<b),0);let ds=[];for(let k=0;k<Q.F[s].a.length;k++)if(ms>>BigInt(k)&1n){if(why[s][k]===-2)throw Error("live support");ds.push(why[s][k]);tick(1)}let id=log.length;log.push([t,s,key]);deps.push(ds);if(remove(t,mt,id))return finish(t)}
 }return null
}
function checkTrace(F,h,guard,proof,W){
 let A=F.concat(Array.from({length:h},(_,v)=>({v:[v],a:[0,1]}))),D=A.map(f=>f.a.filter(w=>guard.every(([v,b])=>!f.v.includes(v)||(w>>f.v.indexOf(v)&1)===b)));
 // Discovery pins hubs only. Checker pins all original factors directly, a logically equivalent stronger initial reduction.
 const tick=n=>{W.visits+=n;if(W.visits>W.cap)throw Error("CAP")};
 for(let [i,j,key] of proof.steps){if(i===j||!A[i]||!A[j])throw Error("reason indices");let V=A[i].v.filter(v=>A[j].v.includes(v));if(!V.length)throw Error("empty overlap");let keyOf=(w,f)=>{tick(V.length+1);return V.reduce((z,v,k)=>z|((w>>f.v.indexOf(v)&1)<<k),0)};if(D[j].some(w=>keyOf(w,A[j])===key))throw Error("live reason support");D[i]=D[i].filter(w=>keyOf(w,A[i])!==key);W.steps++}
 if(!D[proof.empty]||D[proof.empty].length)throw Error("not empty");return true
}
function makeCert(X,arm){
 let F=X.chart,h=X.vars.length,A=[],proofs=[],W={index:0,probe:0,cap:5e7},V={visits:0,steps:0,cap:5e7},meta={raw:0,sliced:0};
 for(let E of arm.epochs){let T=fused(F,A),batch=[];for(let g of E){let pins=[[g[0],g[1]],[g[2],g[3]]],p=traced(T,h,pins,W);if(!p)throw Error("trace nonterminal");checkTrace(T,h,pins,p,V);meta.raw+=p.rawSteps;meta.sliced+=p.steps.length;batch.push({g,p})}proofs.push(batch);A.push(...E)}
 let T=fused(F,A),terminal=traced(T,h,[],W);if(!terminal)throw Error("terminal");checkTrace(T,h,[],terminal,V);meta.raw+=terminal.rawSteps;meta.sliced+=terminal.steps.length;
 let instance_id=X.source.instance_id,guardSchema="EB-PORT-PINS-v1",guardArtifact=[[10,0]],guard_id="GUARD-v1:sha256:"+sha(J(["PNP-GUARD-v1",instance_id,guardSchema,sha(J(guardArtifact))])),schema="T1-EXACT-REGIONAL-SEMJOIN-v1",mapSHA=sha(J(X.map)),residual_id="RESIDUAL-v1:sha256:"+sha(J(["PNP-RESIDUAL-v1",instance_id,guard_id,schema,X.chartSHA,mapSHA]));
 let cert={problem_id:"STRICT-EB4-v1",instance_id,instance:X.source.short_id||X.source.alias+"@"+X.hash.native.slice(0,12),original_N_bits:X.N,source_pin:{registry:"0c14cdc57925788cf7a451dcd5aa171dce860f2c",compiler:"21b9d53fb8166c819b24e708656c742cd3c24f10",corpus:"e315349cd6c1fe3fa696504859f28312f6aab69a"},guard_id:"EMPTY",residual_id:"ROOT",internal:{guard_id,residual_id,guardArtifact,guardSchema,schema,chartSHA:X.chartSHA,mapSHA,vars:X.vars,gauge:X.gauge,discharge:"all E4/B4 and signed edge constraints invariant under global complement"},original_ids:{vertices:[0,X.vertices-1],ports:[0,4*X.vertices-1],edges:[0,X.edges-1],affectedPairs:A.map(([i,a,j,b])=>[X.vars[i],a,X.vars[j],b])},parents:[],claim:"UNSAT via exact interval-factor chart, guarded semijoin exclusions and empty relation",checker:"trace.js checkTrace, fused and independently reconstructed chart",proofs,terminal,traceWork:W,checkWork:V,meta};
 return cert
}
function ablate(X,arm){
 let out=[];for(let omit of [0,arm.epochs.flat().length-1]){let A=[],z=0,failed=0,passed=0,W={index:0,probe:0,deletions:0,queue:0,cap:3e6};try{for(let E of arm.epochs){let F=fused(X.chart,A),Q=buildHub(F,X.vars.length,W,"hub"),D=dualClose(Q,null,[],W,true);if(!D)break;let B=[];for(let g of E){if(z++===omit)continue;let [i,a,j,b]=g;if(!dualClose(Q,D,[[i,a],[j,b]],W)){passed++;B.push(g)}else failed++}A.push(...B)}let T=fused(X.chart,A),Q=buildHub(T,X.vars.length,W,"hub"),terminal=!dualClose(Q,null,[],W,true);out.push({omit,passed,failed,terminal,W})}catch(e){out.push({omit,passed,failed,terminal:false,error:e.message,W})}}return out
}
