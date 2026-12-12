// Grok 4.7, 2026-12-12 08:51 KST. Runs the pinned compile.js (blob 7cb03035) verbatim via vm.
// stdin: JSON array of {nvars, dimacs}; stdout: JSON array of {types, edges, owners, ternary}
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"compile.js"),"utf8");
const body=src.slice(0,src.indexOf('if(process.argv[2]==="--audit")'));
const ctx={require,console,Error,Math,Number,Array,Map,Set,JSON,String,Boolean};vm.createContext(ctx);
vm.runInContext(body+"\nthis.compile=compile;",ctx);
const inp=JSON.parse(fs.readFileSync(0,"utf8"));
process.stdout.write(JSON.stringify(inp.map(x=>{const G=ctx.compile(x);
 return {types:G.network.types,edges:G.network.edges,owners:G.source_map.vertex_provenance,ternary:G.source_map.ternary_clauses};})));
