// Run from a clone of j15marti/pnp: node research/proof-spine-2026-11-26/closure-exceptional-syndrome/2026-11-29_0414_T3_cofactor_dominance/replay.js
// Pinned exact dependencies; no reference proofs used.
const {execFileSync}=require("node:child_process"),crypto=require("node:crypto"),assert=require("node:assert/strict");
const get=(pin,path)=>execFileSync("git",["show",pin+":"+path],{encoding:"utf8",maxBuffer:64*1024*1024});
const sha=s=>crypto.createHash("sha256").update(s,"utf8").digest("hex");
const load=(pin,name)=>new Function("module",get(pin,"research/proof-spine-2026-11-26/closure-exceptional-syndrome/2026-11-29_0414_T3_cofactor_dominance/"+name)+";return module.exports")({});
const core=load("1f9cb608f78b27fc3d96393b8ef77714c51b1263","core.js");
const {closeFirstOrder}=load("54c6a1f33b3f3ea554b9f5a08dce0231b4339869","order.js");
const {fusedTrellis}=load("82c3e0eb64b13832d7b9e0492ea260e9c81c8fe5","fused.js");
const {feedback}=load("0150afb06e62072539f792f87298a5e351b14a5f","feedback.js");
const comp=get("21b9d53fb8166c819b24e708656c742cd3c24f10","research/coordination/shared-eb-2026-11-27/compile.js");
const compile=new Function(comp.slice(comp.indexOf("function compile"),comp.indexOf("function auditLocal"))+";return compile")();
const B=JSON.parse(get("e315349cd6c1fe3fa696504859f28312f6aab69a","research/coordination/shared-unsat-2026-11-27/benchmarks.json"));
const R=JSON.parse(get("0c14cdc57925788cf7a451dcd5aa171dce860f2c","research/coordination/shared-eb-2026-11-27/instance-registry-v1.json"));
const expected=JSON.parse(get("af27e2851f51164347e988052353754651aa6f1a","research/proof-spine-2026-11-26/closure-exceptional-syndrome/2026-11-29_0414_T3_cofactor_dominance/results.json")).results;
const fexp=JSON.parse(get("8e6325a78aad74339a55d85e955d8469b9f10ce7","research/proof-spine-2026-11-26/closure-exceptional-syndrome/2026-11-29_0414_T3_cofactor_dominance/fused-results.json")).results;
for(const id of ["JOINT-24","RANDOM-3CNF-40"]){
 let i=B.instances.find(x=>x.id===id),r=R.instances.find(x=>x.alias==="EB-"+id),g=compile(i),s=JSON.stringify(g.network)+"\n";
 assert.equal(sha(s),r.sha256);assert.equal(s.length*8,r.N_bits);assert.equal(sha(i.dimacs),r.source_cnf.sha256);assert.equal(sha(JSON.stringify(g.source_map)+"\n"),r.source_map_sha256);
 let c=core.chart(g.network),p=core.project(c.F),e=expected.find(x=>x.id===id);
 assert.equal(sha(JSON.stringify(p.trace)),e.project.traceHash);assert.equal(sha(JSON.stringify(p.F)),e.project.residualHash);
 let b=core.dpll(p.F);assert.equal(b.status,"UNSAT");assert.equal(sha(JSON.stringify(b.tree)),e.branch.treeHash);assert.equal(core.verify(p.F,b.tree).ok,true);
 let cf=core.cnfFactors(i),d=core.dpll(cf);assert.equal(d.status,"UNSAT");assert.equal(core.verify(cf,d.tree).ok,true);
 for(let t of fexp.find(x=>x.id===id).runs){let a=fusedTrellis(p.F,t.order,t.gac);for(let k of ["status","stage","trans","lookups","intersections","gacOps","prep","peak","merges"])assert.equal(a[k],t[k],id+" "+t.name+" "+k)}
 console.log(JSON.stringify({id,root:r.sha256,N:r.N_bits,residual:e.project.residualHash,refutation:e.branch.treeHash,verified:true,feedback:feedback(i).rows}));
}
