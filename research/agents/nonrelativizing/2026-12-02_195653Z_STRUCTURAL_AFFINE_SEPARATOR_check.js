// Small-instance verification only; explicit span enumeration is intentional.
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
function basis(rows){let b=[],map=new Map([[0,0]]);for(const v of rows){if(map.has(v))continue;const bit=1<<b.length;b.push(v);for(const [x,s] of [...map])map.set(x^v,s|bit)}return {b,map}}
const sig=(u,b)=>b.reduce((a,v,i)=>a|(parity(u&v)<<i),0);
const val=(s,v,B)=>parity(s&B.map.get(v));
const inter=(A,B)=>basis(A.b.length<B.b.length?[...A.map.keys()].filter(v=>B.map.has(v)):[...B.map.keys()].filter(v=>A.map.has(v)));
let seed=20261202;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
const assert=(x,msg)=>{if(!x)throw Error(msg)};
function verify(n,m,flats,tree){
 let rootRows=flats.flatMap(F=>F.map(e=>e[0])), root=basis(rootRows),width=0,nodes=0,joins=0,states=0;
 function solve(t,x){
   const ids=Array.isArray(t)?t.flat(Infinity):[t];
   const U=basis(ids.flatMap(i=>flats[i].map(e=>e[0])));
   const outside=basis(flats.flatMap((F,i)=>ids.includes(i)?[]:F.map(e=>e[0])));
   const S=inter(U,outside);width=Math.max(width,S.b.length);nodes++;
   let table=Array(1<<S.b.length).fill(0);states+=table.length;
   if(!Array.isArray(t)){
     // At most one functional on U meets the flat.
     let target=null;
     for(let s=0;s<(1<<U.b.length);s++){
       if(flats[t].every(([q,p,c])=>val(s,q,U)===(parity(x&p)^c))){
         assert(target===null,"nonunique leaf target");target=s;
       }
     }
     table.fill(1<<(U.b.length-S.b.length));
     if(target!==null){const a=S.b.reduce((z,v,i)=>z|(val(target,v,U)<<i),0);table[a]--}
   }else{
     const a=solve(t[0],x),b=solve(t[1],x),I=inter(a.U,b.U);
     assert(I.b.every(v=>a.S.map.has(v)&&b.S.map.has(v)),"intersection containment");
     const parts=S.b.map(v=>{
       for(const va of a.S.map.keys())if(b.S.map.has(v^va))return [va,v^va];
       throw Error("boundary decomposition");
     });
     for(let i=0;i<a.table.length;i++)for(let j=0;j<b.table.length;j++){
       if(!I.b.every(v=>val(i,v,a.S)===val(j,v,b.S)))continue;
       const s=parts.reduce((z,[va,vb],k)=>z|((val(i,va,a.S)^val(j,vb,b.S))<<k),0);
       table[s]+=a.table[i]*b.table[j];joins++;
     }
   }
   const brute=Array(table.length).fill(0), seen=new Set();
   for(let u=0;u<(1<<n);u++){
     const key=sig(u,U.b);if(seen.has(key))continue;seen.add(key);
     if(ids.every(i=>!flats[i].every(([q,p,c])=>parity(u&q)===(parity(x&p)^c))))brute[sig(u,S.b)]++;
   }
   assert(table.every((v,i)=>v===brute[i]),"node count mismatch");
   return {U,S,table};
 }
 let comparisons=0;
 for(let x=0;x<(1<<m);x++){
   const got=solve(tree,x).table[0]*(1<<(n-root.b.length));
   let want=0;for(let u=0;u<(1<<n);u++)if(flats.every(F=>!F.every(([q,p,c])=>parity(u&q)===(parity(x&p)^c))))want++;
   assert(got===want,"root count mismatch");comparisons++;
 }
 return {width,nodes,joins,states,comparisons};
}
function tree(ids){if(ids.length===1)return ids[0];let cut=1+rand(ids.length-1);return [tree(ids.slice(0,cut)),tree(ids.slice(cut))]}
function run(){let totals={cases:0,nodes:0,joins:0,states:0,comparisons:0,failures:0};
 for(let trial=0;trial<500;trial++){const n=1+rand(6),m=rand(3),L=1+rand(6);const F=Array.from({length:L},()=>Array.from({length:rand(5)},()=>[rand(1<<n),rand(1<<m),rand(2)]));const r=verify(n,m,F,tree([...F.keys()]));totals.cases++;for(const k of ["nodes","joins","states","comparisons"])totals[k]+=r[k]}
 const controls=[];for(let n=2;n<=10;n++){const F=Array.from({length:n},(_,i)=>[[1<<i,0,0]]);const r=verify(n,0,F,tree([...F.keys()]));assert(r.width===0,"coordinate width");controls.push([n,r.width,2**n-1,r.states])}
 const m=6,F=[Array.from({length:m},(_,i)=>[1<<i,0,0]),Array.from({length:m},(_,i)=>[1<<i,0,1])];assert(verify(m,0,F,[0,1]).width===m,"wide easy control");
 return {totals,controls,wideEasy:m};
}
console.log(JSON.stringify(run()));