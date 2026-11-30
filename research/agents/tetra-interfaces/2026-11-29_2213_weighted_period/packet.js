// Requires pinned check.js generator and registry JSON; run node packet.js generator.js registry.json.
function packetProbe(dimacs){
const lines=dimacs.trim().split("\n"),n=+lines[0].split(" ")[2],F=lines.slice(1).map(l=>l.split(/\s+/).map(Number).slice(0,-1)),I=Array.from({length:n+1},()=>[]),same=new Map();
for(let j=0;j<F.length;j++){const c=F[j];for(const l of c)I[Math.abs(l)].push(j);const k=c.map(Math.abs).sort((a,b)=>a-b).join(",");if(!same.has(k))same.set(k,[]);same.get(k).push(j)}
let groups=0,used=new Set(),privateVars=new Set(),blocked=new Set(),checks=0,walsh=0,tableRows=0,generated=0,reps=0,fullRank={},bin0Rank={},bin1Rank={},e0All={},candidates=0,scopeScans=0,errors=0;
function rank(T,js){let L=T.length,S=[];for(let j of js){let A=T.map(x=>x[j]);for(let step=1;step<L;step*=2)for(let i=0;i<L;i+=2*step)for(let k=0;k<step;k++){let x=A[i+k],y=A[i+k+step];A[i+k]=x+y;A[i+k+step]=x-y;walsh+=2}for(let x=0;x<L;x++)if(A[x])S.push(x)}
let ct=0;for(let h=0;h<L;h++){let valid=true;for(let x=0;x<L;x++)for(let j of js){checks++;if(T[x][j]!==T[x^h][j])valid=false}let f=S.every(s=>{let z=s&h,p=0;while(z){z&=z-1;p^=1}return p===0});if(valid!==f)throw Error("mismatch");ct+=+valid}return Math.log2(ct)}
function add(H,k){H[k]=(H[k]??0)+1}
for(let [key,ids] of same){if(ids.length!==2)continue;candidates++;let vs=key.split(",").map(Number);if(vs.some(v=>privateVars.has(v)||blocked.has(v)))continue;let owners=[...new Set(vs.flatMap(v=>I[v]))].sort((a,b)=>a-b);scopeScans+=owners.length;if(owners.length!==5||owners.some(i=>used.has(i)))continue;
let inside=new Set(vs);if(owners.filter(i=>F[i].every(l=>inside.has(Math.abs(l)))).length!==2)continue;
let ext=[...new Set(owners.flatMap(i=>F[i].map(Math.abs)).filter(v=>!inside.has(v)))].sort((a,b)=>a-b);if(ext.length>3||ext.some(v=>privateVars.has(v)))continue;
let idx=new Map([...ext,...vs].map((v,i)=>[v,i])),T=Array.from({length:1<<ext.length},()=>Array(6).fill(0));
for(let x=0;x<T.length;x++)for(let p=0;p<8;p++){let a=x|(p<<ext.length),e=0;for(let i of owners){let sat=false;for(let l of F[i]){checks++;sat||=((a>>idx.get(Math.abs(l)))&1)===+(l>0)}e+=+!sat}T[x][e]++;generated++}
for(let row of T)if(row.reduce((a,b)=>a+b,0)!==8)throw Error("lost multiplicity");
let r=rank(T,[0,1,2,3,4,5]),r0=rank(T,[0]),r1=rank(T,[1]);add(fullRank,r);add(bin0Rank,r0);add(bin1Rank,r1);add(e0All,T.every(t=>t[0]>0)?"all":"some_or_none");tableRows+=T.length;reps+=T.length/(1<<r);
for(let i of owners)used.add(i);for(let v of vs)privateVars.add(v);for(let v of ext)blocked.add(v);groups++
}
return {n,m:F.length,groups,privateVars:privateVars.size,remaining:n-privateVars.size,ownerClauses:used.size,candidates,scopeScans,tableRows,fullRepresentatives:reps,generated,fullRank,bin0Rank,bin1Rank,e0All,checks,walsh}}
const fs=require('fs');const gen=new Function(fs.readFileSync(process.argv[2],'utf8').split('const fs = require("fs")')[0]+'\nreturn run;')();const ref=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));let results=[];let manifest=gen(o=>results.push({id:o.id,target:packetProbe(o.target),source:packetProbe(o.source)}));for(const row of manifest.rows){const e=ref.rows.find(x=>x.id===row.id);for(const k of ['sha256','N','sourceSha256','sourceN','nearWitnessSha256','satWitnessSha256'])if(e[k]!==row[k])throw Error('auth '+row.id+' '+k)}console.log(JSON.stringify(results,null,2));
