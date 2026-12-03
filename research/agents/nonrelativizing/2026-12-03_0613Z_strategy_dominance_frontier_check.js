function verify(){
let stats={tables:0,games:0,maximalityChecks:0,coverageChecks:0,states:0,winningPathNodes:0,strictCompress:0};
function assert(x){if(!x)throw Error("discrepancy")}
function run(n,table,blocks,first){
 stats.games++;
 const rem=[n]; for(const b of blocks)rem.push(rem.at(-1)-b);
 const E=i=>((i+first)%2===0);
 const res=(i,h)=>Array.from({length:2**rem[i]},(_,y)=>(table>>>((h<<rem[i])+y))&1);
 const le=(a,b)=>a.every((v,j)=>v<=b[j]);
 const raw=(i,h)=>i===blocks.length?res(i,h)[0]: (E(i)?Math.max:Math.min)(...Array.from({length:2**blocks[i]},(_,u)=>raw(i+1,(h<<blocks[i])+u)));
 const layers=[[{h:0}]];
 for(let i=0;i<blocks.length;i++){
  const next=[];const ids=new Map();let width=0;
  for(const node of layers[i]){
   const count=2**blocks[i], g=Array.from({length:count},(_,u)=>res(i+1,(node.h<<blocks[i])+u).map(v=>E(i)?v:1-v));
   width+=new Set(g.map(x=>x.join(""))).size;
   const distinct=[...new Map(g.map((r,u)=>[r.join(""),u])).values()];
   const expected=distinct.filter(u=>!distinct.some(w=>le(g[u],g[w])&&!le(g[w],g[u])));
   const chosen=[]; node.edges=[];
   while(true){
    let picked=-1;
    for(let u=0;u<count;u++){
     // Eliminate existential separator witnesses independently; then evaluate universal (w,z), existential y.
     const missing=chosen.every(r=>g[u].some((v,y)=>v===1&&g[r][y]===0));
     const maximal=g.every((r,w)=>r.every((v,z)=>!(v===1&&g[u][z]===0)||g[u].some((b,y)=>b===1&&g[w][y]===0)));
     stats.maximalityChecks++;
     assert(maximal===!g.some(r=>le(g[u],r)&&!le(r,g[u])));
     if(missing&&maximal){picked=u;break;}
    }
    if(picked<0)break;
    chosen.push(picked);
    const h=(node.h<<blocks[i])+picked,key=res(i+1,h).join("");
    if(!ids.has(key)){ids.set(key,next.length);next.push({h});}
    node.edges.push({u:picked,j:ids.get(key)});
   }
   assert(chosen.length===expected.length);
   for(let u=0;u<count;u++){stats.coverageChecks++;assert(chosen.some(w=>le(g[u],g[w])))}
  }
  if(next.length<width)stats.strictCompress++;
  stats.states+=next.length; layers.push(next);
 }
 for(const q of layers.at(-1))q.val=res(blocks.length,q.h)[0];
 for(let i=blocks.length-1;i>=0;i--)for(const q of layers[i])q.val=(E(i)?Math.max:Math.min)(...q.edges.map(e=>layers[i+1][e.j].val));
 const val=layers[0][0].val;assert(val===raw(0,0));
 function lift(i,h,j){
  stats.winningPathNodes++;
  const q=layers[i][j],a=res(i,h),b=res(i,q.h);
  assert(val===1?le(b,a):le(a,b));
  assert(q.val===val);
  if(i===blocks.length){assert(a[0]===val);return}
  if(E(i)===(val===1)){
   const e=q.edges.find(e=>layers[i+1][e.j].val===val);
   assert(!!e);lift(i+1,(h<<blocks[i])+e.u,e.j);
  }else for(let u=0;u<2**blocks[i];u++){
   const r=res(i+1,(q.h<<blocks[i])+u);
   const e=q.edges.find(e=>{const z=res(i+1,layers[i+1][e.j].h);return E(i)?le(r,z):le(z,r)});
   assert(!!e);lift(i+1,(h<<blocks[i])+u,e.j);
  }
 }
 lift(0,0,0);
}
let seed=20261203;
for(let n=1;n<=4;n++){
 let ts=n<4?Array.from({length:2**(2**n)},(_,i)=>i):Array.from({length:128},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16});
 for(const t of ts){stats.tables++;for(let mask=0;mask<2**(n-1);mask++){let bs=[],b=1;for(let i=0;i<n-1;i++){if(mask&(1<<i)){bs.push(b);b=1}else b++}bs.push(b);for(let p=0;p<2;p++)run(n,t,bs,p)}}
}
return stats;
}
console.log(JSON.stringify(verify(),null,2));
