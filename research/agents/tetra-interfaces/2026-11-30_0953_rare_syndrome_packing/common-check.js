// Usage: node common-check.js pinned-generator.js pinned-registry.json
// Only execute the reviewed pinned generator a996e18142f9f4e92ff5d4a52f2fcc22262a1a44.
const fs=require("fs");
function analyze(o){let lines=o.target.trim().split("\n"),[_,__,ns,ms]=lines[0].split(" "),n=+ns,F=lines.slice(1).map(x=>x.trim().split(/\s+/).slice(0,3).map(Number));if(F.length!==+ms)throw Error("m");let a=new Map(),s=new Set(),p=0;for(let c of F){let key=c.map(Math.abs).sort((a,b)=>a-b).join(","),rhs=1^(c.filter(x=>x<0).length%2);if(!a.has(key))a.set(key,[0,0]);a.get(key)[rhs]++;s.add(c.slice().sort((a,b)=>a-b).join(","))}for(let v of a.values())p+=Math.min(...v);let literalPairs=F.filter(c=>s.has(c.map(l=>-l).sort((a,b)=>a-b).join(","))).length/2;let r=3,k=2,K=BigInt(n)**BigInt(k),target=(K-1n)**3n;const test=d=>d>0&&(1n<<BigInt(d))>target;let absolute=-1,slack=-1;while(test(p-2*r-4*(absolute+1)))absolute++;while(test(p-2*r-16*(slack+1)))slack++;return{id:o.id,n,m:F.length,N:o.target.length*8,p,literalPairs,allCumulativeNonemptySaturated:test(p-2*r),guaranteedAbsoluteExactEnergy:absolute,guaranteedNearMinSlack:slack}}
const gen=fs.readFileSync(process.argv[2],"utf8").split('const fs = require("fs")')[0];
const manifest=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));
let rows=[];const actual=(new Function("emit",gen+"\nreturn run(emit);"))(o=>rows.push(analyze(o)));
if(actual.rows.length!==manifest.rows.length||!actual.rows.every((r,i)=>["id","sha256","sourceSha256","N","sourceN","nearWitnessSha256","satWitnessSha256"].every(k=>r[k]===manifest.rows[i][k])))throw Error("manifest mismatch");
console.log(JSON.stringify({matched:actual.rows.length,rows},null,2));
