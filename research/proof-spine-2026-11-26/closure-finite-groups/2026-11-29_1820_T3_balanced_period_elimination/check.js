// Node 20+, standard library only. Exports run(generator,registry).
function run(generator, registry) {
 const A=(x,m)=>{if(!x)throw Error(m)}, abs=Math.abs, val=(l,x)=>l>0?x[abs(l)]:1-x[abs(l)], E=(F,x)=>F.reduce((s,c)=>s+ +!c.some(l=>val(l,x)),0);
 let stats={groups:0,clauseVisits:0,pairScans:0,rewires:0,parityVisits:0,bruteAssignments:0};
 function analyze(F,n) {
  let d=Array.from({length:n+1},()=>[0,0]), map=new Map();
  for(let c of F){A(c.length===3&&new Set(c.map(abs)).size===3,"proper"); c=c.slice().sort((a,b)=>abs(a)-abs(b));for(let l of c)d[abs(l)][+(l<0)]++;let key=c.map(abs).join(",");if(!map.has(key))map.set(key,[]);map.get(key).push(c);stats.clauseVisits++}
  A(3*F.length===4*n&&d.slice(1).every(a=>a[0]===2&&a[1]===2),"balance");
  let cand=[], local=[], fixed=[];
  for(let cs of map.values()){stats.groups++;if(cs.length===4){let counts=Array(8).fill(0);for(let c of cs)counts[c.reduce((s,l,i)=>s+((l<0?1:0)<<i),0)]++;let p=0;for(let h=0;h<8;h++)if(counts.every((v,i)=>v===counts[i^h]))p++;local.push({cs,rank:Math.log2(p)});continue}
   if(cs.length===2){let f=cs[0].filter((l,i)=>l!==cs[1][i]),b=cs[0].filter((l,i)=>l===cs[1][i]);if(f.length){cand.push({cs,f,b});continue}}
   fixed.push(...cs)
  }
  let occ=Array.from({length:n+1},()=>[]),adj=cand.map(()=>[]),pin=cand.map(()=>false);
  cand.forEach((g,i)=>g.f.forEach(l=>occ[abs(l)].push(i)));
  for(let a of occ){if(a.length===1)pin[a[0]]=true;else if(a.length===2){adj[a[0]].push(a[1]);adj[a[1]].push(a[0])}else A(!a.length,"degree")}
  let seen=new Set(),comps=[],res=fixed.slice(),active=new Set(),rank=0;
  cand.forEach((g,i)=>{if(seen.has(i))return;let q=[i];seen.add(i);for(let j=0;j<q.length;j++)for(let v of adj[q[j]])if(!seen.has(v)){seen.add(v);q.push(v)}
   if(q.some(i=>pin[i])){for(let i of q)res.push(...cand[i].cs);return}
   let gs=q.map(i=>cand[i]);rank++;for(let g of gs)for(let l of g.f)active.add(abs(l));
   for(let g of gs)if(g.f.length===1)res.push(g.b);
   let odd=gs.every(g=>g.f.length===2)&&gs.reduce((s,g)=>s^1^+(g.f[0]<0)^+(g.f[1]<0),0)===1;
   if(odd)res.push(gs.map(g=>g.b[0]));comps.push({gs,odd})
  });
  for(let g of local){rank+=g.rank;for(let l of g.cs[0])active.add(abs(l))}
  return {res,comps,local,active,rank,groups:map.size,groupRows:Array.from(map.values()).map(cs=>cs.length),singleTouch:new Set(Array.from(map.values()).filter(cs=>cs.length===1).flat(2).map(abs)).size}
 }
 function lift(P,x) {
  x=x.slice();
  for(let g of P.local){let vs=g.cs[0].map(abs),ok=false;for(let k=0;k<8;k++){vs.forEach((v,j)=>x[v]=(k>>j)&1);if(!E(g.cs,x)){ok=true;break}}A(ok,"isolated")}
  for(let {gs} of P.comps) {
   let pairs=[];for(let g of gs)if(g.f.length===3||(g.f.length===2&&!val(g.b[0],x)))pairs.push({g,a:g.f[0],b:g.f[1],spare:g.f[2]});
   // The graph vertices are active variables; selected pair constraints are edges.
   function cc(){let adj=new Map();for(let p of pairs)if(!p.drop){for(let l of [p.a,p.b]){let v=abs(l);if(!adj.has(v))adj.set(v,[]);adj.get(v).push(p);stats.pairScans++}}
    let seen=new Set(),parts=[];for(let v of adj.keys()){if(seen.has(v))continue;let q=[v],es=new Set();seen.add(v);for(let j=0;j<q.length;j++)for(let p of adj.get(q[j])){es.add(p);let w=abs(p.a)===q[j]?abs(p.b):abs(p.a);if(!seen.has(w)){seen.add(w);q.push(w)}}parts.push({q,es:[...es],cycle:q.every(v=>adj.get(v).length===2)})}return {adj,parts}}
   for(;;){let {parts}=cc(),cycle=parts.find(c=>c.cycle&&c.es.some(p=>p.spare!==undefined));if(!cycle)break;let p=cycle.es.find(p=>p.spare!==undefined);A(!cycle.q.includes(abs(p.spare)),"spare on cycle");[p.b,p.spare]=[p.spare,p.b];stats.rewires++}
   let {parts}=cc();for(let c of parts)if(c.cycle&&c.es.reduce((s,p)=>s^1^+(p.a<0)^+(p.b<0),0))c.es[0].drop=true;
   let {adj,parts:final}=cc();for(let g of gs)for(let l of g.f)x[abs(l)]=0;
   for(let c of final){let seen=new Set([c.q[0]]),q=[c.q[0]];x[q[0]]=0;for(let j=0;j<q.length;j++){let v=q[j];for(let p of adj.get(v)){let w=abs(p.a)===v?abs(p.b):abs(p.a),b=x[v]^1^+(p.a<0)^+(p.b<0);stats.parityVisits++;if(seen.has(w))A(x[w]===b,"parity");else{seen.add(w);q.push(w);x[w]=b}}}}
  }return x
 }
 let seed=20261129;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function cycle(k,twist=0){let F=[];for(let r=0;r<2;r++)for(let i=0;i<k;i++){let a=r*k+(i+k-1)%k+1,b=r*k+i+1,c=(2*k+i+1)*(r?-1:1);if(twist&&i===0&&r===0)a=-a;F.push([a,b,c],[-a,-b,c])}return {F,n:3*k}}
 function cubic(k){let F=[],edges=[],inc=Array.from({length:2*k},()=>[]);for(let r=0;r<2;r++)for(let i=0;i<k;i++)edges.push([r*k+i,r*k+(i+1)%k]);for(let i=0;i<k;i++)edges.push([i,k+i]);edges.forEach(([u,v],i)=>{inc[u].push((i+1)*(rng(2)?1:-1));inc[v].push((i+1)*(rng(2)?1:-1))});for(let c of inc)F.push(c,c.map(l=>-l));return {F,n:3*k}}
 function mixed(k){let F=[],inc=Array.from({length:k+2},()=>[]),edges=[];for(let i=0;i<k;i++)edges.push([i,(i+1)%k]);edges.push([0,k],[1,k+1]);edges.forEach(([u,v],i)=>{inc[u].push((i+1)*(rng(2)?1:-1));inc[v].push((i+1)*(rng(2)?1:-1))});let next=edges.length;let slots=[];for(let c of inc)while(c.length+slots.filter(s=>s===c).length<3)slots.push(c); // fill boundary slots with paired opposite literals in a second copy instead below
 // duplicate active graph, pair boundary slot i across the two copies
 let g=inc.map(c=>c.slice()),h=inc.map(c=>c.map(l=>Math.sign(l)*(abs(l)+edges.length)));next=2*edges.length;
 for(let i=0;i<g.length;i++)while(g[i].length<3){g[i].push(++next);h[i].push(-next)}
 for(let c of [...g,...h]){let D=c.map(l=>abs(l)<=2*edges.length?-l:l);F.push(c,D)}return {F,n:next}}
 function test(F,n,full){let P=analyze(F,n),vs=[...P.active],b=Array.from({length:n},(_,i)=>i+1).filter(v=>!P.active.has(v));let count=full?2**b.length:32;for(let k=0;k<count;k++){let x=Array(n+1).fill(0);b.forEach((v,j)=>x[v]=full?(k>>j)&1:rng(2));let y=lift(P,x),z=E(P.res,x);A(E(F,y)===z,"lift-energy");if(full){let min=Infinity;for(let a=0;a<2**vs.length;a++){vs.forEach((v,j)=>x[v]=(a>>j)&1);min=Math.min(min,E(F,x));stats.bruteAssignments++}A(min===z,"projection-energy")}}
 return {n,m:F.length,rank:P.rank,removed:vs.length,residual:P.res.length,boundaryTests:count}}
 let small=[];for(let k=3;k<=5;k++)for(let t=0;t<=1;t++)small.push(test(...Object.values(cycle(k,t)),true));for(let k=3;k<=4;k++)for(let j=0;j<5;j++)small.push(test(...Object.values(cubic(k)),true));for(let k=3;k<=4;k++)small.push(test(...Object.values(mixed(k)),true));
 let growth=[];for(let k of [8,16,32,64,128,256])for(let f of [cycle,cubic,mixed])growth.push({family:f.name,...test(...Object.values(f(k)),false)});
 // Exhaust all 4-distinct-mask balanced triples, including isolated rank-two planes.
 let local=0;for(let s=0;s<256;s++){let masks=Array.from({length:8},(_,i)=>i).filter(i=>(s>>i)&1);if(masks.length!==4||[0,1,2].some(j=>masks.filter(i=>(i>>j)&1).length!==2))continue;let F=masks.map(k=>[1,2,3].map((v,j)=>((k>>j)&1)?-v:v));let p=test(F,3,true);A(p.rank===2,"plane");local++}
 // Common root generator run in separate producer; discovery consumes target text only.
 let common=[];let generated=generator(o=>{let lines=o.target.trim().split("\n"),n=+lines[0].split(" ")[2],F=lines.slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));let P=analyze(F,n);let a=Array(n+1).fill(0),b=Array(n+1).fill(1);let conservation=[a,b].map(x=>F.flat().reduce((s,l)=>s+val(l,x),0));A(conservation.every(v=>v===2*n),"conservation");A(P.rank===0&&P.singleTouch===n,"common source-only period");common.push({id:o.id,n,m:F.length,rank:P.rank,removed:P.active.size,singleTouch:P.singleTouch,groups:P.groups,allFalseEnergy:E(F,a),allTrueEnergy:E(F,b),conservation,status:"UNKNOWN"})});
 A(generated.rows.length===registry.rows.length,"manifest rows");for(let i=0;i<common.length;i++){let a=generated.rows[i],b=registry.rows[i];for(let k of ["id","sha256","N","sourceSha256","sourceN","nearWitnessSha256","satWitnessSha256"])A(a[k]===b[k],"hash "+k);Object.assign(common[i],{sha256:a.sha256,N:a.N,sourceSha256:a.sourceSha256,sourceN:a.sourceN,sourceLabel:a.label,guard:"EMPTY",residual:"ROOT"})}
 return {status:"PASS",small,growth,local,common,stats,scope:"finite tests; common roots are UNKNOWN by this projection, reference labels independent"}
}
if(typeof module!=="undefined")module.exports={run};
