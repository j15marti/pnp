// node common-replay.js pinned-generator.js pinned-registry.json
// Pinned inputs: a996e18142f9f4e92ff5d4a52f2fcc22262a1a44, b5341440ee49f53913c7fd726157377a320082b0
const fs=require("fs");
const gen=fs.readFileSync(process.argv[2],"utf8").split('const fs = require("fs")')[0];
const manifest=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));
function replay(o){
 let lines=o.target.trim().split("\n"),[a,b,ns,ms]=lines[0].split(" "),n=+ns,m=+ms,p=0;
 const groups=new Map(),balance=Array.from({length:n},()=>[0,0]);let lit=0;
 for(const line of lines.slice(1)){const c=line.trim().split(/\s+/).map(Number);if(c.length!==4||c[3]!==0||new Set(c.slice(0,3).map(Math.abs)).size!==3)throw Error("invalid row");c.pop();for(let x of c){if(Math.abs(x)>n||!x)throw Error("bad variable");balance[Math.abs(x)-1][x<0?0:1]++;lit++}let key=c.map(Math.abs).sort((a,b)=>a-b).join(","),rhs=1^(c.filter(x=>x<0).length%2);if(!groups.has(key))groups.set(key,[0,0]);groups.get(key)[rhs]++}
 if(lines.length!==m+1||balance.some(v=>v[0]!==2||v[1]!==2))throw Error("balance");
 for(const g of groups.values())p+=Math.min(...g);
 let K=BigInt(n)**2n,X=(K-1n)**3n,logfloor=X.toString(2).length-1,cutoff=logfloor+6;
 return {id:o.id,n,m,N:8*o.target.length,sourceN:8*o.source.length,lit,oppositeParityPacking:p,K:String(K),maxRareSATsyndromeWithAtMost3Pins:cutoff,allSectorsThroughCutoffEmpty:p>cutoff,lowSectorCount:"0",fullCellStatus:"0/K conditional on existence; not newly decided"};
}
let rows=[];const actual=(new Function("emit",gen+"\nreturn run(emit);"))(o=>rows.push(replay(o)));
const keys=["id","sha256","sourceSha256","N","sourceN","nearWitnessSha256","satWitnessSha256"];if(actual.rows.length!==manifest.rows.length||!actual.rows.every((r,i)=>keys.every(k=>r[k]===manifest.rows[i][k])))throw Error("manifest mismatch");
for(let r of rows){if(!r.allSectorsThroughCutoffEmpty)throw Error("unexpected low-sector survivor");let a=actual.rows.find(x=>x.id===r.id);r.sha256=a.sha256;r.sourceSha256=a.sourceSha256;r.nearWitnessSha256=a.nearWitnessSha256;r.satWitnessSha256=a.satWitnessSha256}
console.log(JSON.stringify({matched:actual.rows.length,sourceWitnessHashMatches:15,generatorRef:"a996e18142f9f4e92ff5d4a52f2fcc22262a1a44",manifestRef:"b5341440ee49f53913c7fd726157377a320082b0",hashImplementation:"reviewed pinned generator SHA256; not independent implementation",localTruthEvaluations:actual.localTruthEvaluations,sectionClauses:actual.sectionClauses,nominalLiteralCheckBudget:actual.nominalLiteralCheckBudget,rows},null,2));
