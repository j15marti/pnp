// M49-GBF: finite controls for greedy full-rank buffer theorem.
// Run: node 2026-12-05_M49_GBF_GREEDY_BUFFER_FRONTIER_check.js
"use strict";
const ODD=[1,2,4,7,8,11,13,14], SINGLE=[1,2,4,8];
const pop=x=>{let n=0;while(x){x&=x-1;n++;}return n;};
const rank=vs=>{const b=[];for(let x of vs){while(x){let i=31-Math.clz32(x);if(b[i])x^=b[i];else{b[i]=x;break;}}}return b.filter(Boolean).length;};
const assert=(x,msg)=>{if(!x)throw Error(msg);};
function* comb(n,d,start=0,arr=[]){if(!d){yield arr;return;}for(let i=start;i<=n-d;i++)yield* comb(n,d-1,i+1,[...arr,i]);}
function* subspaces(n){for(let d=0;d<=n;d++)for(const piv of comb(n,d)){const free=[];for(let i=0;i<d;i++)for(let j=piv[i]+1;j<n;j++)if(!piv.includes(j))free.push([i,j]);for(let z=0;z<2**free.length;z++){const rows=piv.map(p=>1<<p);free.forEach(([i,j],k)=>{if(z>>k&1)rows[i]|=1<<j;});yield rows;}}}
function* product(lists,i=0,a=[]){if(i===lists.length){yield a;return;}for(const x of lists[i])yield* product(lists,i+1,[...a,x]);}
function conflict(a,b){return a.some((x,j)=>(x&b[j])===0);}
let counts={exhaustiveMaps:0,randomMaps:0,localProjectedPairs:0,globalPackingPoints:0,sameCellPoints:0,collisionPairChecks:0,coupledMaps:0,randomCircuitControls:0,attainingOutputs:0};
function test(rows,m){
 const q=(d,j)=>rows.reduce((acc,row,i)=>acc|((pop(((row>>>(3*j))&7)&d)%2)<<i),0);
 const val=a=>a.reduce((v,d,j)=>v^q(d,j),0);
 const cols=Array.from({length:m},(_,j)=>[1,2,4].map(x=>q(x,j)));
 let V=[],buf=[],rem=Array.from({length:m},(_,i)=>i);
 while(true){let j=rem.find(j=>rank([...V,...cols[j]])===V.length+3);if(j===undefined)break;V.push(...cols[j]);buf.push(j);rem=rem.filter(x=>x!==j);}
 const b=buf.length, k=rank(cols.flat());
 if(cols.reduce((s,x)=>s+rank(x),0)>k)counts.coupledMaps++;
 assert(rank(V)===3*b,"buffer independent");
 const same=(u,v)=>rank([...V,u^v])===V.length;
 const pairs=new Map();
 for(const j of rem){
  assert(rank([...V,...cols[j]])<=V.length+2,"maximal buffers");
  let pair;for(const u of ODD)for(const v of ODD)if((u&v)===0&&same(q(u,j),q(v,j)))pair=[u,v];
  assert(pair!==undefined,"nonbuffer incompatible pair");pairs.set(j,pair);counts.localProjectedPairs++;
 }
 // Finite enumeration only. The proof uses Gaussian elimination, not this table.
 const bv=new Map();
 for(const a of product(buf.map(()=>ODD))){let z=0;a.forEach((d,i)=>z^=q(d,buf[i]));assert(!bv.has(z),"buffer injection");bv.set(z,a);}
 assert(bv.size===2**(3*b),"buffer surjectivity");
 const baseline=Array(m).fill(8);for(const j of rem)baseline[j]=pairs.get(j)[0];
 const target=val(baseline);
 let cells=new Map(),nA=0;
 for(const a of product(Array.from({length:m},(_,j)=>buf.includes(j)?ODD:SINGLE))){
  const z=val(a),key=rem.map(j=>a[j]).join(",");
  if(!cells.has(z))cells.set(z,new Set());
  assert(!cells.get(z).has(key),"global packing: collision without conflicting nonbuffer");
  cells.get(z).add(key);nA++;
 }
 assert(nA===2**(2*m+b),"global packing count");counts.globalPackingPoints+=nA;
 const cell=[];
 for(const a of product(rem.map(j=>pairs.get(j)))){
  const x=Array(m).fill(8);a.forEach((d,i)=>x[rem[i]]=d);
  let z=0;rem.forEach(j=>z^=q(x[j],j));
  const fill=bv.get(target^z);assert(fill!==undefined,"compensation exists");
  fill.forEach((d,i)=>x[buf[i]]=d);
  assert(val(x)===target,"same cell");
  for(const y of cell){assert(conflict(x,y),"incompatible");counts.collisionPairChecks++;}
  cell.push(x);
 }
 assert(cell.length===2**(m-b),"same-cell packing count");counts.sameCellPoints+=cell.length;
}
let seed=123456789;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
for(const m of [1,2])for(const rows of subspaces(3*m)){test(rows,m);counts.exhaustiveMaps++;}
for(const m of [3,4,5])for(let i=0;i<100;i++){
 const k=rnd()%(3*m+1), rows=Array.from({length:k},()=>rnd()&((1<<(3*m))-1));
 test(rows,m);counts.randomMaps++;
}
// Explicit coupled rank-three example (identical full image spaces).
for(let m=2;m<=5;m++){test([0,1,2].map(i=>Array.from({length:m},(_,j)=>1<<(3*j+i)).reduce((a,b)=>a|b,0)),m);counts.randomMaps++;}
// Independent random transcript circuits with K+G<3m: no valid decoder can exist.
for(const m of [1,2,3])for(let t=0;t<160;t++){
 let K=2*m+(rnd()%m),G=3*m-K-1;
 const mask=()=>rnd()&((1<<(3*m+G))-1);
 const gates=Array.from({length:G},(_,i)=>[mask()&((1<<(3*m+i))-1),mask()&((1<<(3*m+i))-1),rnd()&1,rnd()&1]);
 const outs=Array.from({length:K},()=>[mask(),rnd()&1]);
 const map=new Map();let failed=false;
 for(const d of product(Array.from({length:m},()=>ODD))){
  let a=d.reduce((v,x,j)=>v|((x&7)<<(3*j)),0);
  gates.forEach(([u,v,c,e],i)=>{a|=(((pop(a&u)%2)^c)&((pop(a&v)%2)^e))<<(3*m+i);});
  let z=outs.reduce((v,[u,c],i)=>v|(((pop(a&u)%2)^c)<<i),0);
  let common=map.get(z)||Array(m).fill(15);
  common=common.map((x,j)=>x&d[j]);map.set(z,common);
  if(common.some(x=>x===0))failed=true;
 }
 assert(failed,"under-budget circuit unexpectedly correct");counts.randomCircuitControls++;
}
// Matching construction: choose Delta expanded blocks, remainder one-AND selectors.
for(let m=1;m<=4;m++)for(let delta=0;delta<=m;delta++){
 for(const d of product(Array.from({length:m},()=>ODD))){
  d.forEach((x,j)=>{
   const a=x&1,b=(x>>1)&1,c=(x>>2)&1;
   let i;if(j<delta){i=[a,b,c,1^a^b^c].findIndex(v=>v);}else{const p=a^b,q=c^(p&(a^c));i=p?(q?0:1):(q?2:3);}
   assert(x>>i&1,"attaining decoder");counts.attainingOutputs++;
  });
 }
}
const report=JSON.stringify(counts);
if(typeof console!=="undefined")console.log(report);
