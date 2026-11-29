// Run from any checkout of j15marti/pnp with the pinned commits available:
 // node research/proof-spine-2026-11-26/closure-exceptional-syndrome/2026-11-29_0556_T3_weighted_cofactor/replay.js
const {execFileSync}=require("node:child_process");
const show=(pin,path)=>execFileSync("git",["show",pin+":"+path],{encoding:"utf8",maxBuffer:16*1024*1024});
const prefix="research/coordination/shared-eb-2026-11-27/";
const cc=show("21b9d53fb8166c819b24e708656c742cd3c24f10",prefix+"compile.js");
const compile=new Function(cc.slice(cc.indexOf("function compile"),cc.indexOf("function auditLocal"))+";return compile")();
const source=show("1f9cb608f78b27fc3d96393b8ef77714c51b1263","research/proof-spine-2026-11-26/closure-exceptional-syndrome/2026-11-29_0414_T3_cofactor_dominance/core.js");
const core=new Function("const module={exports:{}};"+source+";return module.exports")();
const W=require("./weighted.js"), O=require("./omission.js"), A=require("./adaptive.js");
const corpus=JSON.parse(show("e315349cd6c1fe3fa696504859f28312f6aab69a","research/coordination/shared-unsat-2026-11-27/benchmarks.json"));
const registry=JSON.parse(show("0c14cdc57925788cf7a451dcd5aa171dce860f2c",prefix+"instance-registry-v1.json"));
const recorded=require("./results.json"), omissions=require("./omission-results.json");
for(const r of recorded.results){
 const x=corpus.instances.find(x=>x.id===r.id),reg=registry.instances.find(x=>x.alias==="EB-"+r.id),g=compile(x),s=JSON.stringify(g.network)+"\n";
 if(W.sha256(s)!==reg.sha256||s.length*8!==reg.N_bits||W.sha256(JSON.stringify(g.source_map)+"\n")!==reg.source_map_sha256||W.sha256(x.dimacs)!==reg.source_cnf.sha256)throw Error("source authentication");
 const C=core.chart(g.network),P=core.project(C.F,8),order=W.closeOrder(P.F);
 if(W.sha256(JSON.stringify(P.F))!==r.chartHash||JSON.stringify(order)!==JSON.stringify(r.order))throw Error("chart mismatch");
 if(!core.verify(P.F,r.tree).ok)throw Error("root replay");
 for(const mode of ["merge","dominance"]){const z=W.weighted(P.F,order,mode,512,100000,true);if(JSON.stringify(z)!==JSON.stringify(Object.fromEntries(Object.entries(r.arms[mode]).filter(([k])=>k!=="witnessCheck"))))throw Error("weighted replay");if(W.checkWord(P.F,order,z.witness)!==(z.minimum??z.upper))throw Error("witness");}
 const o=O.omission(P.F,core,60000000), expected=omissions.result.find(x=>x.id===r.id);
 if(o.status!==expected.status||o.covered!==expected.covered)throw Error("omission replay");
 for(const c of o.cases){const e=expected.cases.find(x=>x.i===c.i);if(e.treeHash&&W.sha256(JSON.stringify(c.tree))!==e.treeHash)throw Error("tree hash");}
 const a=A.adaptive(P.F,core); console.log(JSON.stringify({id:r.id,omission:o.status,covered:o.covered,adaptive:a.status,coreCount:a.cores.length,intersection:a.intersection.length,discovery:a.discovery,verification:a.verification}));
}
