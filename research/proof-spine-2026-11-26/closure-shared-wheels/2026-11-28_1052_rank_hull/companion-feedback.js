const fs=require('node:fs');
const pins={"registry":["research/coordination/shared-eb-2026-11-27/instance-registry-v1.json","0c14cdc57925788cf7a451dcd5aa171dce860f2c"],"corpus":["research/coordination/shared-unsat-2026-11-27/benchmarks.json","e315349cd6c1fe3fa696504859f28312f6aab69a"],"native":["research/agents/ground-up-unsat-bounds/2026-11-27_T3_native_transport_replay/native.js","303d735ba73855b69b47df734d4d3686f760b215"]};
const data=Object.fromEntries(Object.keys(pins).map(k=>[k,fs.readFileSync(process.argv[2]+'/'+k,'utf8')]));
console.log(JSON.stringify((function feedback(data){
 const {sha,canon,key}=new Function(data.native+";return {sha,canon,key};")(),A=(b,s)=>{if(!b)throw Error(s)},enc=x=>JSON.stringify(x)+"\n",reg=JSON.parse(data.registry),corp=JSON.parse(data.corpus),out=[];
 const cap=1000000;
 function arm(C0,n,width,mode){
  let C=C0.map(c=>c.slice()),D=new Set(C.map(key)),m={events:0,scans:0,lits:0,pairs:0,learned:0,flips:0,changedTies:0,nodes:0,peakRows:C.length,peakLits:C.flat().length,peakDepth:0},learn=[],moves=[],witness=null,tree=null,status="UNKNOWN",started=Date.now(),preferred=null;
  function tick(k=1){if(m.events+k>cap)throw Error('cap');m.events+=k}
  function deduce(){let n0=C.length,occ=Array.from({length:n+1},()=>[[],[]]);C.forEach((c,i)=>c.forEach(l=>{tick();occ[Math.abs(l)][+(l>0)].push(i)}));outer:for(let v=1;v<=n;v++)for(let i of occ[v][1])for(let j of occ[v][0]){m.pairs++;tick(1+C[i].length+C[j].length);let a=canon([...C[i].filter(x=>x!==v),...C[j].filter(x=>x!==-v)]);if(a.some(x=>a.includes(-x))||a.length>width||D.has(key(a)))continue;
   // Independent parent/pivot check via signed set cancellation, then add.
   let s=new Set(C[i].concat(C[j]));s.delete(v);s.delete(-v);tick(s.size+2);A(C[i].includes(v)&&C[j].includes(-v)&&s.size===a.length&&a.every(l=>s.has(l)),"resolution replay");D.add(key(a));C.push(a);learn.push({parents:[i,j],pivot:v,clause:a});m.learned++;m.peakRows=C.length;m.peakLits+=a.length;if(m.learned>=128||m.pairs>=50000)break outer}}
  function evalRow(c,a){let k=0,s=0;for(let l of c){tick();if(a[Math.abs(l)]===+(l>0)){k++;s+=l>0?1:-1}}return [k,((s%3)+3)%3,k%3,s]}
  function flip(start,cached,residue){let a=Array(n+1).fill(start),occ=Array.from({length:n+1},()=>[]);C.forEach((c,i)=>{for(let l of c){tick();occ[Math.abs(l)].push(i)}});let rows=C.map(c=>evalRow(c,a));let count=rows.reduce((s,r)=>s+Number(r[0]===0),0),zero=rows.reduce((s,r)=>s+Number(r[0]>0&&r[1]===0),0);
   let first=[count,zero],trace=[];for(let t=0;t<64;t++){let best=null,plain=null;
    for(let v=1;v<=n;v++){a[v]^=1;let q=count,z=zero;if(cached){for(let i of new Set(occ[v])){let b=evalRow(C[i],a),r=rows[i];q+=Number(!b[0])-Number(!r[0]);z+=Number(b[0]>0&&b[1]===0)-Number(r[0]>0&&r[1]===0)}}else {let R=C.map(c=>evalRow(c,a));q=R.filter(r=>!r[0]).length;z=R.filter(r=>r[0]&&r[1]===0).length}a[v]^=1;if(q>=count)continue;if(!plain||q<plain.q)plain={v,q,z};if(!best||q<best.q||(residue&&q===best.q&&z<best.z))best={v,q,z}}
    if(!best)break;if(plain.v!==best.v)m.changedTies++;a[best.v]^=1;for(let i of new Set(occ[best.v]))rows[i]=evalRow(C[i],a);count=best.q;zero=best.z;m.flips++;trace.push([best.v,count,zero]);if(!count)break}
   // Full row recomputation ensures both residues and exact counts remain valid.
   let all=C.map(c=>evalRow(c,a));A(enc(rows)===enc(all),"cached table");A(count===all.filter(r=>!r[0]).length,"score");moves.push({start,first,final:[count,zero],trace,rows:all,assignment:a.slice(1)});return {a,count}}
  function prop(p){let a=p.slice();for(;;){let change=false,score=Array(n+1).fill(0),all=true;for(let c of C){m.scans++;tick();let free=[],sat=false;for(let l of c){m.lits++;tick();let x=a[Math.abs(l)];if(x<0)free.push(l);else if(x===+(l>0)){sat=true;break}}if(sat)continue;all=false;if(!free.length)return {fail:true};if(free.length===1){a[Math.abs(free[0])]=+(free[0]>0);change=true}else for(let l of free)score[Math.abs(l)]++}if(!change)return {a,score,all}}}
  function visit(p,depth=0){m.nodes++;m.peakDepth=Math.max(m.peakDepth,depth);tick();let r=prop(p);if(r.fail)return null;if(r.all){witness=r.a.map(x=>x<0?0:x);return "SAT"}let v=1;for(let i=2;i<=n;i++)if(r.score[i]>r.score[v])v=i;A(r.a[v]<0,"pivot");let bits=preferred?[preferred[v],1-preferred[v]]:[0,1],ch=[];for(let b of bits){let a=r.a.slice();a[v]=b;ch[b]=visit(a,depth+1);if(witness)return "SAT"}return [v,ch[0],ch[1]]}
  try{
   const early=prop(Array(n+1).fill(-1)); A(!early.fail&&!early.all&&early.a.every(v=>v<0),'first UP-stalled state must match root');m.earlyEvents=m.events;
   if(mode==="flips"||mode==="table"||mode==="residue"){let a=flip(0,mode!=="flips",mode==="residue"),b=flip(1,mode!=="flips",mode==="residue");preferred=(a.count<=b.count?a:b).a}
   if(["deductions","table","residue"].includes(mode)){deduce();if(mode!=="deductions"){let a=flip(0,true,mode==="residue"),b=flip(1,true,mode==="residue");preferred=(a.count<=b.count?a:b).a}}
   tree=visit(Array(n+1).fill(-1));status=witness?"SAT":"UNSAT";
  }catch(e){if(e.message!=="cap")throw e;status="UNKNOWN"}
  let check={events:0,leaves:0,learned:0};
  let B=C0.map(c=>c.slice());for(let q of learn){let [i,j]=q.parents,v=q.pivot,s=new Set(B[i].concat(B[j]));check.events+=B[i].length+B[j].length;A(B[i].includes(v)&&B[j].includes(-v),"parents");s.delete(v);s.delete(-v);A(s.size===q.clause.length&&q.clause.every(l=>s.has(l))&&!q.clause.some(l=>s.has(-l)),"independent resolution");B.push(q.clause);check.learned++}A(enc(B)===enc(C),"database");
  function audit(t,p){let a=p.slice(),fail=false;for(;;){let changed=false;for(let i=B.length-1;i>=0;i--){let c=B[i],free=[],sat=false;check.events++;for(let l of c){check.events++;let x=a[Math.abs(l)];if(x<0)free.push(l);else if(x===+(l>0))sat=true}if(sat)continue;if(!free.length){fail=true;break}if(free.length===1){a[Math.abs(free[0])]=+(free[0]>0);changed=true}}if(fail||!changed)break}if(fail){check.leaves++;return}A(t!==null&&Array.isArray(t),"invalid leaf");let v=t[0];if(a[v]>=0){audit(t[a[v]+1],a);return}for(let b=0;b<2;b++){let z=a.slice();z[v]=b;audit(t[b+1],z)}}
  if(status==="UNSAT")audit(tree,Array(n+1).fill(-1));if(status==="SAT")A(C0.every(c=>c.some(l=>witness[Math.abs(l)]===+(l>0))),"original SAT");
  return {width,mode,status,m,check,elapsedMs:Date.now()-started,learn,moves,tree,witness};
 }
 let cases=["JOINT-24","RANDOM-3CNF-40"].map(id=>{let s=corp.instances.find(x=>x.id===id),r=reg.instances.find(x=>x.alias==="EB-"+id).source_cnf;A(sha(s.dimacs)===r.sha256&&s.dimacs.length*8===r.N_bits,"auth");return {...s,entry:r}});
 let fano=[[1,2,3],[1,4,5],[1,6,7],[2,4,6],[2,5,7],[3,4,7],[3,5,6]].flatMap(c=>[c,c.map(x=>-x)]),fd="p cnf 7 14\n"+fano.map(c=>c.join(" ")+" 0").join("\n")+"\n",h=sha(fd);cases.push({id:"FANO-NAE",nvars:7,dimacs:fd,entry:{alias:"FANO-NAE",short_id:"CNF-FANO-NAE@"+h.slice(0,12),instance_id:"DIMACS-CNF-v1:sha256:"+h,sha256:h,N_bits:fd.length*8}});
 for(let s of cases){let C=s.dimacs.trim().split("\n").slice(1).map(l=>canon(l.trim().split(/\s+/).map(Number).slice(0,-1)));let arms=[];for(let w of [2,4])for(let mode of ["base","flips","deductions","table","residue"])arms.push(arm(C,s.nvars,w,mode));out.push({entry:s.entry,id:s.id,dimacs:s.id==="FANO-NAE"?fd:undefined,guard_id:"EMPTY",residual_id:"ROOT",original_ids:{variables:[1,s.nvars],clauses:[1,C.length]},parents:[],cap,arms})}
 return out;
})(data)));
