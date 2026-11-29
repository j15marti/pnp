// node replay.js <pinned compile.js> <pinned benchmarks.json>
const fs=require("node:fs"),crypto=require("node:crypto"),{sha,experiment}=require("./mask.js"),cnfPilot=require("./cnf.js");
const src=fs.readFileSync(process.argv[2],"utf8"),data=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));
const compile=eval("(function(){function compile(instance)"+src.split("function compile(instance)")[1].split("function auditLocal")[0]+";return compile;})()");
const expected=JSON.parse(fs.readFileSync(__dirname+"/results.json","utf8")),companion=JSON.parse(fs.readFileSync(__dirname+"/cnf-results.json","utf8"));
const hash=s=>crypto.createHash("sha256").update(s).digest("hex");
if(hash("abc")!==sha("abc"))throw Error("hash");
for(const r of expected){const c=data.instances.find(x=>x.id===r.id)||{nvars:Number(r.dimacs.split(" ")[2]),dimacs:r.dimacs};const G=compile(c),raw=JSON.stringify(G.network)+"\n";if(hash(raw)!==r.h||raw.length*8!==r.N)throw Error("native authentication");if(r.cnf&&hash(c.dimacs)!==r.cnf)throw Error("CNF authentication");if(r.map&&hash(JSON.stringify(G.source_map)+"\n")!==r.map)throw Error("map authentication");let z=experiment(G.network,r.root.res.length-1);if(JSON.stringify(z)!==JSON.stringify(r.root))throw Error("root replay "+r.id);if(r.perturbation&&JSON.stringify(experiment(G.network,8))!==JSON.stringify(r.perturbation))throw Error("perturbation replay "+r.id);if(r.cnf&&JSON.stringify(cnfPilot(c))!==JSON.stringify(companion.find(x=>x.id===r.id)))throw Error("CNF replay");console.log(r.id,r.h,"PASS")}
