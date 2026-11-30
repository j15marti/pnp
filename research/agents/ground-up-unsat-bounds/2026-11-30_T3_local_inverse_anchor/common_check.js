// Node: require the pinned check.js generator body with CLI footer removed (see report).
// Exported functions can be run against any regenerated target string.
function localInverse3(target){
 const lines=target.trim().split("\n"),n=Number(lines[0].split(" ")[2]),m=Number(lines[0].split(" ")[3]);
 const C=lines.slice(1).map(l=>l.trim().split(/\s+/).slice(0,3).map(v=>Math.abs(Number(v))));
 const occ=Array.from({length:n+1},()=>[]);
 C.forEach((row,j)=>row.forEach(v=>occ[v].push(j)));
 const inv=new Array(n+1).fill(null);let probes=0;
 for(let j=0;j<m;j++){
  const adj=[...new Set(C[j].flatMap(v=>occ[v]))].filter(k=>k!==j);
  for(let k=0;k<adj.length;k++)for(let l=k+1;l<adj.length;l++){
   probes++;let S=new Set();
   for(const v of [...C[j],...C[adj[k]],...C[adj[l]]]){if(S.has(v))S.delete(v);else S.add(v)}
   if(S.size===1){const v=S.values().next().value;if(!inv[v])inv[v]=[j,adj[k],adj[l]]}
  }
 }
 const load=new Uint32Array(m);let q=0,w=0;
 for(let i=1;i<=n;i++){
  if(!inv[i]){q++;continue}
  const S=new Set();
  for(const j of inv[i]){load[j]++;w=Math.max(w,load[j]);for(const v of C[j]){if(S.has(v))S.delete(v);else S.add(v)}}
  if(S.size!==1||!S.has(i))throw Error("bad inverse");
 }
 return {n,m,q,w,probes};
}
function replay(generatorText,registry){
 // Use only the reviewed pinned generator a996e18142f9f4e92ff5d4a52f2fcc22262a1a44.
 const src=generatorText.split('const fs = require("fs")')[0];
 const run=new Function(src+"\nreturn run;")();
 const results=[];
 const got=run(o=>results.push({id:o.id,...localInverse3(o.target)}));
 const keys=["sourceSha256","sourceN","sha256","N","n","m","nearWitnessSha256","satWitnessSha256","guard","residual"];
 for(const row of got.rows){const expected=registry.rows.find(r=>r.id===row.id);if(!expected||keys.some(k=>row[k]!==expected[k]))throw Error("hash mismatch "+row.id)}
 return {authenticated:got.rows.length,results};
}
if(typeof module!=="undefined")module.exports={localInverse3,replay};
if(typeof require!=="undefined"&&typeof module!=="undefined"&&require.main===module){
 const fs=require("fs");
 if(process.argv.length!==4)throw Error("Usage: node common_check.js pinned-generator.js registry.json");
 console.log(JSON.stringify(replay(fs.readFileSync(process.argv[2],"utf8"),JSON.parse(fs.readFileSync(process.argv[3],"utf8"))),null,2));
}
