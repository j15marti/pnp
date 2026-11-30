// Node check.js /path/to/pinned/check.js /path/to/pinned/registry.json
const fs=require('fs');const source=fs.readFileSync(process.argv[2],'utf8');const gen=source.split('const fs = require("fs")')[0];const run=Function(gen+"\nreturn run;")();const manifest=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));const hash=s=>require('crypto').createHash('sha256').update(s,'ascii').digest('hex');
function checkVolume(run,manifest,hash){
const assert=(b,m)=>{if(!b)throw Error(m)};
const abs=Math.abs;
const parse=s=>s.trim().split("\n").slice(1).map(z=>z.trim().split(/\s+/).slice(0,-1).map(Number));
const scope=c=>c.map(abs).sort((a,b)=>a-b).join(",");
const bad=(F,x)=>F.reduce((v,c)=>v+Number(!c.some(l=>l>0?x[abs(l)]:!x[abs(l)])),0);
let evaluations=0;
function classify(F,priv){
 const p=new Map(priv.map((v,i)=>[v,i])), I=F.map(c=>c.filter(l=>p.has(abs(l)))), ports=F.flatMap(c=>c.filter(l=>!p.has(abs(l))));
 assert(I.every(c=>c.length),"empty inner clause");
 const mass=I.reduce((s,c)=>s+2**(3-c.length),0);
 if(mass>8)return null;
 let disjoint=true;
 for(let i=0;i<I.length;i++)for(let j=0;j<i;j++)if(!I[i].some(l=>I[j].includes(-l)))disjoint=false;
 const cover=mass===8&&disjoint;
 // Explicit full private and independently abstract external-literal truth tables.
 const external=ports.length; assert(external<=8,"unexpected ports");
 for(let e=0;e<(1<<external);e++){
 let min=Infinity;
 for(let x=0;x<(1<<priv.length);x++){
   let k=0,cost=0;
   for(const c of F){let sat=false;for(const l of c){if(p.has(abs(l))){if(((x>>p.get(abs(l)))&1)===(l>0?1:0))sat=true;}else{if((e>>k)&1)sat=true;k++;}}cost+=Number(!sat);}
   min=Math.min(min,cost);evaluations++;
 }
 assert(min===Number(cover&&e===0),"volume projection");
 }
 return {cover,mass,ports};
}
const shapes=[];
for(let a=0;a<=2;a++)for(let b=0;b<=4;b++)for(let c=0;c<=8;c++)if(4*a+2*b+c<=8&&(a+2*b+3*c)%4===0&&(a+2*b+3*c)>0){
 const k=(a+2*b+3*c)/4;if(a&&k<1||b&&k<2||c&&k<3)continue;shapes.push([k,a,b,c,4*a+2*b+c]);
}
const T=[[1,2,3],[1,2,3],[1,2,4],[2,3,5],[3,1,6]], slots=T.flatMap((c,i)=>c.map((v,j)=>[v,i,j])).filter(x=>x[0]<=3);
let total=0,or=0,balanced=0,balancedOr=0,balancedUnique=0,balancedUniqueOr=0;
for(let s=0;s<1<<slots.length;s++){
 const F=T.map(c=>c.slice());
 slots.forEach(([v,i,j],k)=>{if((s>>k)&1)F[i][j]=-v});
 let counts=[1,2,3].map(v=>F.flat().filter(l=>l===v).length),bal=counts.every(x=>x===2);
 let c=classify(F,[1,2,3]);total++;or+=+c.cover;balanced+=+bal;balancedOr+=+(bal&&c.cover);
 let unique=F[0].join(",")!==F[1].join(",");balancedUnique+=+(bal&&unique);balancedUniqueOr+=+(bal&&unique&&c.cover);
}
let pairPatterns=0,pairOR=0;
for(let a=0;a<16;a++)for(let b=0;b<16;b++){
 const bits=x=>[0,1,2,3].reduce((s,i)=>s+((x>>i)&1),0);
 if(bits(a)!==2||bits(b)!==2)continue;
 const F=[0,1,2,3].map(i=>[((a>>i)&1)?1:-1,((b>>i)&1)?2:-2,3+i]);
 const c=classify(F,[1,2]);pairPatterns++;pairOR+=+c.cover;
}
function scan(F){
 const idx=new Map(),sc=new Map();
 for(let i=0;i<F.length;i++){
  let c=F[i],k=scope(c);if(!sc.has(k))sc.set(k,[]);sc.get(k).push(i);
  for(const l of c){let v=abs(l);if(!idx.has(v))idx.set(v,[]);idx.get(v).push(i);}
 }
 const cand=new Map();
 for(const [k,ids] of sc)if(ids.length>=2)cand.set(k,k.split(",").map(Number));
 for(const c of F)for(let a=0;a<c.length;a++)for(let b=a+1;b<c.length;b++){let u=[abs(c[a]),abs(c[b])].sort((a,b)=>a-b),k=u.join(",");if(!cand.has(k))cand.set(k,u);}
 let stats={pairsOR:0,pairsTaut:0,triplesOR:0,triplesTaut:0,candidates:cand.size,checked:0};
 const blocks=[], used=new Set(), dead=new Set();
 for(const priv of cand.values()){
  if(priv.some(v=>idx.get(v).length!==4))continue;
  let ids=[...new Set(priv.flatMap(v=>idx.get(v)))],local=ids.map(i=>F[i]);
  let inner=local.map(c=>c.filter(l=>priv.includes(abs(l))).length);
  if(priv.length===2&&!(ids.length===4&&inner.every(x=>x===2)))continue;
  if(priv.length===3&&!(ids.length===5&&inner.filter(x=>x===3).length===2&&inner.filter(x=>x===2).length===3))continue;
  const c=classify(local,priv);assert(c!==null,"mass");
  stats.checked++;
  stats[(priv.length===2?"pairs":"triples")+(c.cover?"OR":"Taut")]++;
  if(priv.some(v=>used.has(v))||ids.some(i=>dead.has(i)))continue;
  priv.forEach(v=>used.add(v));ids.forEach(i=>dead.add(i));blocks.push({priv,ids,ports:c.cover?c.ports:[]});
 }
 return {stats,blocks,residual:F.filter((_,i)=>!dead.has(i)).concat(blocks.filter(b=>b.ports.length).map(b=>b.ports)),removed:used.size};
}
function gauge(F,n,seed){
 let state=seed>>>0;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state};
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=rnd()%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
 let p=shuffle(Array.from({length:n},(_,i)=>i+1)),g=Array.from({length:n},()=>((rnd()>>>16)&1)?1:-1);
 return shuffle(F.map(c=>shuffle(c.map(l=>Math.sign(l)*g[abs(l)-1]*p[abs(l)-1]))));
}
let rows=[];
let result=run(o=>{
 const row=manifest.rows.find(r=>r.id===o.id);assert(row,"missing row");
 assert(hash(o.source)===row.sourceSha256&&hash(o.target)===row.sha256&&hash(o.near)===row.nearWitnessSha256&&(!o.witness||hash(o.witness)===row.satWitnessSha256),"auth "+o.id);
 let F=parse(o.target),src=parse(o.source);
 assert(o.target.length*8===row.N&&o.source.length*8===row.sourceN,"encoding");
 let d=Array.from({length:row.n+1},()=>[0,0]);F.forEach(c=>{assert(c.length===3&&new Set(c.map(abs)).size===3,"proper");c.forEach(l=>d[abs(l)][+(l<0)]++);});
 assert(d.slice(1).every(q=>q[0]===2&&q[1]===2)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(","))).size===F.length,"balance unique");
 const bits=s=>[0,...s.split("").map(Number)];
 assert(bad(F,bits(o.near))===1,"near");if(o.witness)assert(bad(F,bits(o.witness))===0,"sat witness");else for(let j=0;j<8;j++)assert(bad(src.slice(0,8),[0,j&1,(j>>1)&1,(j>>2)&1])===1,"source NO");
 const a=scan(F),b=scan(gauge(F,row.n,20261129));assert(JSON.stringify(a.stats)===JSON.stringify(b.stats)&&a.residual.length===b.residual.length&&a.removed===b.removed,"gauge");
 rows.push({id:o.id,N:row.N,sha256:row.sha256,sourceSha256:row.sourceSha256,nearWitnessSha256:row.nearWitnessSha256,satWitnessSha256:row.satWitnessSha256,...a.stats,removed:a.removed,residualClauses:a.residual.length,gaugeReplay:true});
});
assert(result.rows.every((r,i)=>r.sha256===manifest.rows[i].sha256),"manifest");
return {classification:{shapes,total,or,balanced,balancedOr,balancedUnique,balancedUniqueOr,pairPatterns,pairOR},evaluations,rows,limitations:"Generator and SHA implementation are pinned peer code, checksum verification not an independent SHA implementation. Source UNSAT controls checked only at source; target reduction replay by pinned generator. Projection not a complete solver. Gauge permutes variables, complements variables, permutes clauses/literals. Counts local truth trials, not full bit cost or CM."};
}
console.log(JSON.stringify(checkVolume(run,manifest,hash),null,2));
