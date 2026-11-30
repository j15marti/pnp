function sha(s){
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
const len=s.length,bytes=new Uint8Array(Math.ceil((len+9)/64)*64);for(let i=0;i<len;i++){let c=s.charCodeAt(i);if(c>127)throw Error("ASCII");bytes[i]=c}bytes[len]=128;let d=new DataView(bytes.buffer);d.setUint32(bytes.length-8,Math.floor(len*8/4294967296));d.setUint32(bytes.length-4,(len*8)>>>0);
const r=(x,n)=>x>>>n|x<<(32-n);
let w=new Uint32Array(64);
for(let i=0;i<bytes.length;i+=64){for(let j=0;j<16;j++)w[j]=d.getUint32(i+4*j);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10))}
let [a,b,c,e,f,g,h,k]=H;
for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0,u=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))|0; k=h;h=g;g=f;f=(e+t)|0;e=c;c=b;b=a;a=(t+u)|0}
let z=[a,b,c,e,f,g,h,k];for(let j=0;j<8;j++)H[j]=(H[j]+z[j])>>>0;
}return H.map(x=>x.toString(16).padStart(8,"0")).join("");
}
/* Run: node experiment.js /path/to/pinned/check.js /path/to/pinned/registry.json */
function study(run,manifest){
 const A=(b,msg)=>{if(!b)throw Error(msg)}, abs=Math.abs;
 const val=(l,x)=>l>0?x[abs(l)]:1-x[abs(l)];
 const energy=(F,x)=>F.reduce((s,c)=>s+ +!c.some(l=>val(l,x)),0);
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 function balanced(F,n){let d=Array.from({length:n+1},()=>[0,0]);for(const c of F){A(c.length===3&&new Set(c.map(abs)).size===3,"proper");for(const l of c)d[abs(l)][+(l<0)]++}A(d.slice(1).every(x=>x[0]===2&&x[1]===2)&&3*F.length===4*n,"balance")}
 function project(input,n){
  let rows=input.map((c,id)=>({c,id})),next=input.length,cert=[],stats={rounds:0,scans:0,candidates:0,tableLiteralTests:0,auditAssignments:0,auditLiteralTests:0,S:0,P:0};
  for(;;){stats.rounds++;const occ=Array.from({length:n+1},()=>[]),groups=new Map();
   for(const o of rows){for(const l of o.c){occ[abs(l)].push(o);stats.scans++}if(o.c.length===3&&new Set(o.c.map(abs)).size===3){const k=o.c.map(abs).sort((a,b)=>a-b).join(",");if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o)}}
   let used=new Set(),newrows=[];
   for(const [key,full] of groups){if(full.length!==2)continue;stats.candidates++;
    const vs=key.split(",").map(Number),I=new Set(vs);
    if(!vs.every(v=>occ[v].length===4))continue;
    const owned=[...new Set(vs.flatMap(v=>occ[v]))].sort((a,b)=>a.id-b.id);
    if(owned.length!==5||owned.some(o=>used.has(o.id)||o.c.length!==3||new Set(o.c.map(abs)).size!==3))continue;
    const ports=[];let valid=true;
    for(const o of owned){const outside=o.c.filter(l=>!I.has(abs(l)));if(outside.length>1){valid=false;break}if(outside.length)ports.push(outside[0])}
    if(!valid||ports.length!==3)continue;
    const costs=[],witness=[];
    for(let p=0;p<8;p++){let best=6,bestq=0;for(let q=0;q<8;q++){let b=0,j=0;for(const o of owned){let sat=0;for(const l of o.c){stats.tableLiteralTests++;let v;if(I.has(abs(l)))v=((q>>vs.indexOf(abs(l)))&1)^+(l<0);else v=(p>>j++)&1;sat|=v}b+=1-sat}if(b<best){best=b;bestq=q}}costs.push(best);witness.push(bestq)}
    const type=costs.every(x=>x===0)?"P":costs.every((x,j)=>x===+(j===0))?"S":null;if(!type)continue;
    const replacement=type==="S"?{c:ports,id:next++}:null;
    for(const o of owned)used.add(o.id);
    if(replacement)newrows.push(replacement);
    cert.push({vs,owned:owned.map(o=>o.id),ports,type,replacement,witness});stats[type]++;
   }
   if(!used.size)break;
   rows=rows.filter(o=>!used.has(o.id)).concat(newrows);
  }
  // Independent global replay using indexed original clauses and literal-value tuples;
  // verify internal privacy, exact ownership, exact energy, and recorded witness for each port.
  const map=new Map(input.map((c,id)=>[id,c])),idx=Array.from({length:n+1},()=>new Set());
  for(const [id,c] of map)for(const l of c)idx[abs(l)].add(id);
  for(const t of cert){let V=new Set(t.vs),own=new Set(t.owned),p=[];
   for(const v of V)A(idx[v].size===4&&[...idx[v]].every(id=>own.has(id)),"private replay");
   const f=t.owned.map(id=>{A(map.has(id),"owner replay");return map.get(id)});
   for(const c of f)for(const l of c)if(!V.has(abs(l)))p.push(l);
   A(p.join()===t.ports.join(),"port replay");
   for(let a=0;a<8;a++){let min=6,recorded=-1;for(let b=0;b<8;b++){stats.auditAssignments++;let k=0,score=0;for(const c of f){const vals=c.map(l=>{stats.auditLiteralTests++;return V.has(abs(l))?Number(Boolean(b&(1<<t.vs.indexOf(abs(l))))!==Boolean(l<0)):Number(Boolean(a&(1<<k++)))});score+=Number(vals.every(x=>x===0))}min=Math.min(min,score);if(b===t.witness[a])recorded=score}A(min===(t.type==="S"&&a===0?1:0)&&recorded===min,"energy replay")}
   for(const id of t.owned){for(const l of map.get(id))idx[abs(l)].delete(id);map.delete(id)}
   if(t.replacement){A(!map.has(t.replacement.id)&&t.replacement.c.join()===p.join(),"replacement replay");map.set(t.replacement.id,p);for(const l of p)idx[abs(l)].add(t.replacement.id)}
  }
  A(JSON.stringify([...map])===JSON.stringify(rows.map(o=>[o.id,o.c])),"residual replay");
  return {rows,cert,stats};
 }
 function maxAutarky(F,n,x){const occ=Array.from({length:n+1},()=>[]),support=new Int8Array(F.length),removed=new Uint8Array(n+1),queue=[];let scans=0;for(let i=0;i<F.length;i++){for(const l of F[i]){occ[abs(l)].push([i,val(l,x)]);support[i]+=val(l,x);scans++}if(support[i]===0)queue.push(i)}
  for(let k=0;k<queue.length;k++)for(const l of F[queue[k]]){let v=abs(l);if(removed[v])continue;removed[v]=1;for(const [i,t] of occ[v]){scans++;if(t&&--support[i]===0)queue.push(i)}}
  let kept=0,touched=0,remain=0;for(let v=1;v<=n;v++)kept+=1-removed[v];for(const c of F){if(c.some(l=>!removed[abs(l)])){touched++;A(c.some(l=>!removed[abs(l)]&&val(l,x)),"autarky replay")}else remain++}return {kept,touched,remain,scans}}
 function parse(s){let ls=s.trimEnd().split("\n"),n=Number(ls.shift().split(" ")[2]);return {n,F:ls.map(l=>l.trim().split(/\s+/).slice(0,-1).map(Number))}}
 const results=[];const m=run(o=>{const {F,n}=parse(o.target);balanced(F,n);let r=project(F,n),near=[0,...o.near].map(Number);
 const vars=new Set(r.rows.flatMap(o=>o.c.map(abs)));let alltrue=Array(n+1).fill(1),allfalse=Array(n+1).fill(0);
 results.push({id:o.id,N:o.target.length*8,n,m:F.length,deficiency:F.length-n,afterRows:r.rows.length,afterVars:vars.size,...r.stats,alltrue:maxAutarky(F,n,alltrue),allfalse:maxAutarky(F,n,allfalse),near:maxAutarky(F,n,near),nearEnergy:energy(F,near),nearResidualEnergy:energy(r.rows.map(o=>o.c),near)});
 });A(JSON.stringify(m.rows)===JSON.stringify(manifest.rows),"pinned manifest");
 // BKS 20-clause base, with independent brute force deletion witnesses.
 let h=3,base=[];for(const ports of [[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]]){base.push(...S(ports,h+1,h+2,h+3));h+=3}
 balanced(base,h);let deletion=new Set(),opt=20,baseChecks=0;
 for(let a=0;a<2**h;a++){let x=[0,...Array.from({length:h},(_,i)=>(a>>i)&1)],bad=[];for(let j=0;j<base.length;j++){baseChecks+=3;if(!base[j].some(l=>val(l,x)))bad.push(j)}opt=Math.min(opt,bad.length);if(bad.length===1)deletion.add(bad[0])}
 A(opt===1&&deletion.size===20,"BKS MU");
 const grow=[];let F=base,n=h;
 for(let depth=0;depth<=4;depth++){balanced(F,n);let r=project(F,n);let residual=r.rows.map(o=>o.c),vs=new Set(residual.flatMap(c=>c.map(abs)));let exact="UNKNOWN",lifted=null;if(vs.size<=15){const a=[...vs];let min=residual.length,best=[];for(let mask=0;mask<2**a.length;mask++){let x=Array(n+1).fill(0);a.forEach((v,j)=>x[v]=(mask>>j)&1);let en=energy(residual,x);if(en<min){min=en;best=x}}for(const t of r.cert.slice().reverse()){let p=t.ports.reduce((s,l,i)=>s|(val(l,best)<<i),0);t.vs.forEach((v,j)=>best[v]=(t.witness[p]>>j)&1)}lifted=energy(F,best);A(lifted===min,"lifted energy");exact=min===0?"SAT":"UNSAT";A(min===1,"grow energy")}
 grow.push({depth,n,m:F.length,N:(`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("")).length*8,afterRows:residual.length,afterVars:vs.size,...r.stats,exact,lifted});if(depth<4){let next=[];for(const c of F){next.push(...S(c,n+1,n+2,n+3));n+=3}F=next}}
 return {results,grow,baseChecks,baseDeletionWitnesses:deletion.size,manifestReplay:true};
}
const fs=require('fs');const source=fs.readFileSync(process.argv[2],'utf8');const m=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));const run=new Function(source.split('const fs = require')[0]+'\nreturn run;')();run(o=>{const r=m.rows.find(r=>r.id===o.id);if(sha(o.target)!==r.sha256||sha(o.source)!==r.sourceSha256||sha(o.near)!==r.nearWitnessSha256||(o.witness!==null&&sha(o.witness)!==r.satWitnessSha256))throw Error('sha')});console.log(JSON.stringify(study(()=>({rows:[]}),{rows:[]}),null,2));
