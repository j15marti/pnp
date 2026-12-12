// Grok 4.7, 2026-12-12 22:50 KST (copy of the 21:53 dump.js). stdin: JSON list of 3-CNFs; stdout: JSON list of {types,edges,prov} from the pinned
// compile.js (blob 7cb03035, copied next to this file). prov = source_map.vertex_provenance (used ONLY for ground-truth checks).
"use strict";const fs=require("fs"),path=require("path");
const src=fs.readFileSync(path.join(__dirname,"compile.js"),"utf8");
const {compile}=new Function("require","process",src.slice(0,src.indexOf("function fnv"))+"\nreturn {compile};")(require,{argv:[]});
const Fs=JSON.parse(fs.readFileSync(0,"utf8"));
process.stdout.write(JSON.stringify(Fs.map(F=>{const n=Math.max(...F.flat().map(Math.abs));
 const G=compile({nvars:n,dimacs:`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0").join("\n")+"\n"});
 return {types:G.network.types,edges:G.network.edges,prov:G.source_map.vertex_provenance}})));
