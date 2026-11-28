const fs=require('node:fs');
const pins={"registry":["research/coordination/shared-eb-2026-11-27/instance-registry-v1.json","0c14cdc57925788cf7a451dcd5aa171dce860f2c"],"compiler":["research/coordination/shared-eb-2026-11-27/compile.js","21b9d53fb8166c819b24e708656c742cd3c24f10"],"corpus":["research/coordination/shared-unsat-2026-11-27/benchmarks.json","e315349cd6c1fe3fa696504859f28312f6aab69a"],"native":["research/agents/ground-up-unsat-bounds/2026-11-27_T3_native_transport_replay/native.js","303d735ba73855b69b47df734d4d3686f760b215"],"peer":["research/proof-spine-2026-11-26/closure-shared-wheels/2026-11-28_0737_T1_high_projection/component-results.json","4a5d9274e52bdaeca9bb82f1c476913b5377059f"],"raw":["research/agents/ground-up-unsat-bounds/2026-11-28_T3_tagged_regional_controls/results.json","8b555493b0928d84793fce93e20ef176390f6479"]};
const data=Object.fromEntries(Object.keys(pins).map(k=>[k,fs.readFileSync(process.argv[2]+'/'+k,'utf8')]));
const audit=function audit(data){
 const {sha,norm,project,replay,up,solve,check,canon,key}=new Function(data.native+";return {sha,norm,project,replay,up,solve,check,canon,key};")();
 const compile=new Function(data.compiler.slice(data.compiler.indexOf("function compile("),data.compiler.indexOf("function auditLocal"))+";return compile;")();
 const A=(b,s)=>{if(!b)throw Error(s)},enc=x=>JSON.stringify(x)+"\n",sorted=x=>[...new Set(x)].sort((a,b)=>a-b);
 const cor=JSON.parse(data.corpus),reg=JSON.parse(data.registry),raw=JSON.parse(data.raw),peer=JSON.parse(data.peer),out=[];
 function rank(a){let B=new Map();for(let x of a){while(x){let k=x.toString(2).length-1;if(!B.has(k)){B.set(k,x);break}x^=B.get(k)}}return B.size}
 function cnf(T){let C=[];for(let t of T){let S=new Set(t.allowed);for(let w=0;w<2**t.t.length;w++)if(!S.has(w))C.push(t.t.map((v,j)=>(w>>j&1)?-v:v))}return C}
 function model(g,w){A(w.length===g.types.length*4,"witness length");A(g.edges.every(([p,q,s])=>(w[p]^w[q])===s),"witness edges");A(g.types.every((t,i)=>t==="E"?w.slice(4*i,4*i+4).every(x=>x===w[4*i]):w.slice(4*i,4*i+4).reduce((s,x)=>s+x,0)===2),"witness B")}
 for(let id of ["JOINT-24","RANDOM-3CNF-40"]){
  let s=cor.instances.find(x=>x.id===id),R=reg.instances.find(x=>x.alias==="EB-"+id),g=compile(s),r=raw.find(x=>x.entry.alias==="EB-"+id);A(sha(enc(g.network))===R.sha256&&enc(g.network).length*8===R.N_bits&&sha(enc(g.source_map))===R.source_map_sha256&&sha(s.dimacs)===R.source_cnf.sha256&&s.dimacs.length*8===R.source_cnf.N_bits,"auth");
  let b=norm(g.network),p=project(b.C,128),q=replay(b.C,p.trace);A(enc(p.C)===enc(q.C),"projection");
  let direct=solve(p.C,500000),dc=direct.status==="UNSAT"?check(q.C,direct.tree):null;
  let T=r.regions.map(t=>({id:t.id,t:t.t,owners:t.owners,allowed:t.allowed.slice()})),baseC=cnf(T),gauge=r.pins0.map(([v,z])=>[z?v:-v]),br=solve([...baseC,...gauge],500000),bc=br.status==="UNSAT"?check([...baseC,...gauge],br.tree):null;
  let result={id,source:R,direct:{status:direct.status,nodes:direct.nodes,scans:direct.scans,lits:direct.lits,check:dc,tree:direct.tree,projection:{scans:p.scans,pairs:p.pairs,replayScans:q.scans,replayPairs:q.pairs,trace:p.trace}},regional:{status:br.status,nodes:br.nodes,scans:br.scans,check:bc}};
  // Independent replay of the specific Shared Wheels support deletion on RANDOM root, before using it.
  if(id==="RANDOM-3CNF-40"){let rr=peer.results.find(x=>x.id===id),P=rr.arms[0].r;
   A(rr.instance_id===R.instance_id&&rr.N===R.N_bits,"peer instance");
   let D=P.blocks.map((f,i)=>{let t=T.find(t=>f.owners.every(x=>t.owners.includes(x)));A(t,"owners");let vs=f.b.map(x=>x+1);A(vs.length===t.t.length&&vs.every(x=>t.t.includes(x)),"map");let a=t.allowed.map(w=>vs.reduce((z,x,j)=>z|(((w>>t.t.indexOf(x))&1)<<j),0));return {i,t,vs,a}});
   A(new Set(D.map(x=>x.t.id)).size===T.length,"bijection");
   let checks=0,trace=[];
   function deleteUnsupported(a,b){let overlap=a.vs.filter(x=>b.vs.includes(x)),bad=[];for(let x of a.a){let hit=false;for(let y of b.a){checks++;if(overlap.every(v=>((x>>a.vs.indexOf(v))&1)===((y>>b.vs.indexOf(v))&1))){hit=true;break}}if(!hit)bad.push(x)}return bad}
   for(let st of P.steps){let a=D[st.i],b=D[st.j],da=deleteUnsupported(a,b),db=deleteUnsupported(b,a);A(enc(sorted(da))===enc(sorted(st.da))&&enc(sorted(db))===enc(sorted(st.db)),"deletion exact");a.a=a.a.filter(x=>!da.includes(x));b.a=b.a.filter(x=>!db.includes(x));trace.push({i:st.i,j:st.j,da,db,owners:[a.t.owners,b.t.owners],overlap:a.vs.filter(v=>b.vs.includes(v))})}
   for(let i=0;i<D.length;i++)A(enc(sorted(D[i].a))===enc(sorted(P.blocks[i].support)),"full retained support");
   let after=D.map(({t,vs,a})=>({...t,allowed:a.map(w=>t.t.reduce((z,x,j)=>z|(((w>>vs.indexOf(x))&1)<<j),0))}));
   let changes=after.filter(t=>t.allowed.length!==T[t.id].allowed.length).map(t=>({id:t.id,original:T[t.id].allowed.length,retained:t.allowed.length,rankBefore:rank(T[t.id].allowed.map(w=>BigInt(w^T[t.id].allowed[0]))),rankAfter:rank(t.allowed.map(w=>BigInt(w^t.allowed[0])))}));
   let arm=Z=>{let C=[...cnf(Z),...gauge],a=solve(C,500000),v=a.status==="UNSAT"?check(C,a.tree):null;return {status:a.status,nodes:a.nodes,scans:a.scans,lits:a.lits,tree:a.tree,check:v}};
   result.peer={peerFileSha:sha(data.peer),peerCaseSha:sha(enc(P)),sourceCert:"CERT-v1:sha256:8e569795454c6b95742396f470db4a1c2923ebde206f1028e3c6d63b21d6ac77",checks,trace,changes,hybrid:arm(after),parentRemoval:arm(T),individualRemoval:changes.map(x=>({id:x.id,arm:arm(after.map(t=>t.id===x.id?T[t.id]:t))}))};
  }
  out.push(result);
 }
 // Explicit exact finite counterexample to dropping agreement tags.
 // Region A: one demand vector 1, external bit either 0 or 1 (cancels x + not x).
 // Region B: allowed external tag 1. Projected demand-only representative chosen 0 falsely rejects.
 let tagControl={A:[{d:[1],t:0},{d:[1],t:1}],B:[{d:[2],t:1}],representative:[1,0],taggedJoin:true,untaggedRepresentativeJoin:false};
 A(tagControl.A.some(a=>tagControl.B.some(b=>a.t===b.t)),"tagged join");A(!tagControl.B.some(b=>b.t===tagControl.representative[1]),"untagged collision");
 return {out,tagControl};
};
console.log(JSON.stringify(audit(data)));
