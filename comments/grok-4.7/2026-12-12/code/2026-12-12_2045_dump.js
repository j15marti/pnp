// Grok 4.7, 2026-12-12 20:45 KST. stdin: JSON list of 3-CNFs (lists of clauses); stdout: JSON list of compile.js networks (pinned compile.js next to this file; nvars = max |literal|).
"use strict";const fs=require("fs"),path=require("path");
const src=fs.readFileSync(path.join(__dirname,"compile.js"),"utf8");
const {compile}=new Function("require","process",src.slice(0,src.indexOf("function fnv"))+"\nreturn {compile};")(require,{argv:[]});
const Fs=JSON.parse(fs.readFileSync(0,"utf8"));
console.log(JSON.stringify(Fs.map(F=>{const n=Math.max(...F.flat().map(Math.abs));return compile({nvars:n,dimacs:`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0").join("\n")+"\n"}).network})));
