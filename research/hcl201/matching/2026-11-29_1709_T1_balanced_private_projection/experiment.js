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
 for(let depth=0;depth<=4;depth++){balanced(F,n);let r=project(F,n);let residual=r.rows.map(o=>o.c),vs=new Set(residual.flatMap(c=>c.map(abs)));let exact="UNKNOWN";if(vs.size<=15){const a=[...vs];let min=residual.length;for(let mask=0;mask<2**a.length;mask++){let x=[];a.forEach((v,j)=>x[v]=(mask>>j)&1);min=Math.min(min,energy(residual,x))}exact=min===0?"SAT":"UNSAT";A(min===1,"grow energy")}
 grow.push({depth,n,m:F.length,N:(`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("")).length*8,afterRows:residual.length,afterVars:vs.size,...r.stats,exact});if(depth<4){let next=[];for(const c of F){next.push(...S(c,n+1,n+2,n+3));n+=3}F=next}}
 return {results,grow,baseChecks,baseDeletionWitnesses:deletion.size,manifestReplay:true};
}
const fs=require('fs');const crypto=require('crypto');const source=fs.readFileSync(process.argv[2],'utf8');const run=new Function(source.split('const fs = require')[0]+'\nreturn run;')();const manifest=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));const hash=s=>crypto.createHash('sha256').update(s,'ascii').digest('hex');const checkedRun=emit=>run(o=>{const r=manifest.rows.find(r=>r.id===o.id);if(hash(o.target)!==r.sha256||hash(o.source)!==r.sourceSha256||hash(o.near)!==r.nearWitnessSha256||(o.witness!==null&&hash(o.witness)!==r.satWitnessSha256))throw Error('independent SHA');emit(o)});console.log(JSON.stringify(study(checkedRun,manifest),null,2));
