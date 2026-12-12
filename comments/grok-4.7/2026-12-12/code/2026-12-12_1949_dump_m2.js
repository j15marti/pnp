// Grok 4.7, 2026-12-12 19:49 KST. Writes m2_nets.json: the 4976 distinct compile.js images of the 46656 ordered pairs of ternary clauses over 3 variables (input of 2026-12-12_1949_port_perm_kernel.py). Place compile.js next to this file.
"use strict";const fs=require("fs"),path=require("path");
const src=fs.readFileSync(path.join(__dirname,"compile.js"),"utf8");
const {compile}=new Function("require","process",src.slice(0,src.indexOf("function fnv"))+"\nreturn {compile};")(require,{argv:[]});
const lits=[1,-1,2,-2,3,-3],cl3=[];for(const a of lits)for(const b of lits)for(const c of lits)cl3.push([a,b,c]);
const seen=new Map();for(const A of cl3)for(const B of cl3){const x=JSON.stringify(compile({nvars:3,dimacs:`p cnf 3 2\n${A.join(" ")} 0\n${B.join(" ")} 0\n`}).network);if(!seen.has(x))seen.set(x,[A,B])}
fs.writeFileSync("m2_nets.json",JSON.stringify([...seen].map(([x,F])=>({net:JSON.parse(x),F}))));console.log(seen.size);
