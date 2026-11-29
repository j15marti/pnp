const fs=require("node:fs"),M=require("./parallel.js"),A=require("./motif-audit.js"),C=require("./connected-controls.js");
const [compiler,corpusPath,registryPath]=process.argv.slice(2);
if(!registryPath)throw Error("usage: node replay.js pinned-compile.js pinned-benchmarks.json pinned-registry.json");
let text=fs.readFileSync(compiler,"utf8");
let compile=new Function(text.slice(text.indexOf("function compile("),text.indexOf("function auditLocal("))+";return compile;")();
let corpus=JSON.parse(fs.readFileSync(corpusPath)),reg=JSON.parse(fs.readFileSync(registryPath)),audit=require("./motif-audit.json");
for(const p of audit.roots){let inst=corpus.instances.find(x=>x.id===p.id),r=reg.instances.find(x=>x.alias==="EB-"+p.id),g=compile(inst),s=JSON.stringify(g.network)+"\n";
if(M.sha(s)!==r.sha256||s.length*8!==r.N_bits||M.sha(JSON.stringify(g.source_map)+"\n")!==r.source_map_sha256||M.sha(inst.dimacs)!==r.source_cnf.sha256)throw Error("hash");
let native=A.toCNF(g.network),v=A.verifyTree(native.rows,native.h,p.native.tree);
let F=inst.dimacs.trimEnd().split("\n").slice(1).map(x=>x.trim().split(/\s+/).map(Number).slice(0,-1)),w=A.verifyTree(F,inst.nvars,p.companion.tree);
if(!v.ok||!w.ok||M.sha(JSON.stringify(p.native.tree))!==p.native.hash||M.sha(JSON.stringify(p.companion.tree))!==p.companion.hash)throw Error("replay");
console.log(JSON.stringify({id:p.id,native:v,companion:w}));
}
for(const p of require("./connected-controls.json")){let g=C.nativeFamily(p.k,p.bad),s=JSON.stringify(g)+"\n",n=M.normalize(g),r=C.factoredMotif(n.rows,n.n,A.fullResponse);if(M.sha(s)!==p.hash||s.length*8!==p.N||r.terminal!==p.terminal||M.sha(JSON.stringify(r.components))!==p.certificateHash||(r.terminal==="SAT"&&!M.check(g,n,r.assignment)))throw Error("control");}
console.log("All recorded controls replayed");
