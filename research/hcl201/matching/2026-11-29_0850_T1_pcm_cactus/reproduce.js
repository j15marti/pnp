// Run from this directory with Node. Pinned dependencies must match report.md.
// Independent SHA256 is Node crypto; no source-map or reference-label advice.
const fs=require("node:fs"), path=require("node:path"), crypto=require("node:crypto");
const root=path.resolve(__dirname,"../../../..");
const compiler=fs.readFileSync(path.join(root,"research/coordination/shared-eb-2026-11-27/compile.js"),"utf8");
const compile=new Function(compiler.slice(compiler.indexOf("function compile("),compiler.indexOf("function auditLocal("))+";return compile")();
const corpus=JSON.parse(fs.readFileSync(path.join(root,"research/coordination/shared-unsat-2026-11-27/benchmarks.json"),"utf8"));
const old=require("../2026-11-29_0706_T1_pcm_demand/demand.js"), peer=require("../2026-11-29_0706_T1_pcm_demand/certified-demand.js");
const Ca=require("./cactus.js"), M=require("./incidence.js"), C=require("./all-cuts.js"), I=require("./inequalities.js"), A=require("./compress.js"), Q=require("./solve-replay.js");
const hash=s=>crypto.createHash("sha256").update(s).digest("hex");
const expected=JSON.parse(fs.readFileSync(path.join(__dirname,"summary.json"),"utf8"));
const saved=JSON.parse(fs.readFileSync(path.join(__dirname,"compressed-results.json"),"utf8"));
for(let j=0;j<expected.length;j++){
 let ex=expected[j],inst=corpus.instances.find(x=>x.id===ex.id),G=compile(inst).network,s=JSON.stringify(G)+"\n";
 if(hash(s)!==ex.hash||Buffer.byteLength(s)*8!==ex.N)throw Error("source authentication");
 let clauses=[],cert=[],n=old.normalize(G),words=0,raw=0,compressed=0;
 for(let {rs,H} of peer.blocks(n)){let T=Ca.acquire(rs,H),ineq,method;
 if(T.status==="EXACT"){ineq=I.inequalities(T);method="cactus"}else{T=M.acquire(rs,H);if(T.status!=="EXACT")throw Error(T.status);let r=C.allCuts(T);if(r.status!=="EXACT")throw Error(r.status);ineq=r.out;method="allCuts"}
 let r=A.compress(T,ineq),allowed=[];raw+=ineq.length;compressed+=r.rows.length;
 for(let w=0;w<2**H.length;w++){let h=new Map(H.map((x,j)=>[x,(w>>j)&1])),ok=r.rows.every(a=>a.v.reduce((s,k,i)=>s+k*h.get(H[i]),0)<=a.b);
 let ref=old.gadget(rs,h,{edges:0,construct:0});if(ok!==ref.feasible)throw Error("reference mismatch");if(ok)allowed.push(w);words++}
 cert.push({owners:rs.flatMap(r=>r.owners),H,method,raw:ineq.length,rows:r.rows});clauses.push(...Q.tableCNF(H,allowed))}
 if(JSON.stringify(cert)!==JSON.stringify(saved[j].cert)||raw!==ex.raw||compressed!==ex.compressed||words!==ex.words)throw Error("certificate mismatch");
 let r=Q.solve(clauses);if(r.status!=="UNSAT")throw Error("root result");let replay=Q.replay(clauses,r.proof);
 console.log(JSON.stringify({id:ex.id,hash:ex.hash,N:ex.N,raw,compressed,words,nodes:r.nodes,replay}));
}