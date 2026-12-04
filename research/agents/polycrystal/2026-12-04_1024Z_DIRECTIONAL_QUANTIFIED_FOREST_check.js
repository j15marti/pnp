'use strict';
function quantifiedCheck(){
 const assert=(p,m)=>{if(!p)throw Error(m)};
 const range=n=>Array.from({length:n},(_,i)=>i);
 const sat=(c,a)=>c.s===1?(a[c.a]>a[c.b]||a[c.a]>a[c.c]):(a[c.a]<a[c.b]||a[c.a]<a[c.c]);
 function game(cs,n,x,univ,order){
  const a=Array(n).fill(0);
  function rec(k){if(k===n)return cs.every(c=>sat(c,a));const v=order[k],u=(univ>>v)&1;for(let t=1;t<=x;t++){a[v]=t;let good=rec(k+1);if(good!==Boolean(u))return good}return Boolean(u)}
  return rec(0)
 }
 function robust(cs,n,x,univ){
  if(cs.some(c=>(univ>>c.a)&1))return false;
  const vs=range(n).filter(v=>!((univ>>v)&1)),a=Array(n).fill(0);
  function rec(k){
   if(k===vs.length)return cs.every(c=>{let z=c.s===1?x:1, b=(univ>>c.b)&1?z:a[c.b],d=(univ>>c.c)&1?z:a[c.c];return c.s===1?(a[c.a]>b||a[c.a]>d):(a[c.a]<b||a[c.a]<d)});
   for(let t=1;t<=x;t++){a[vs[k]]=t;if(rec(k+1))return true}return false
  }
  return rec(0)
 }
 function options(vs){return [-1,1].flatMap(s=>vs.map(a=>{const [b,c]=vs.filter(v=>v!==a);return {s,a,b,c}}))}
 let checks=0,truths=0,falses=0,leafOnly=0,mixedUniversal=0;
 for(const c of options([0,1,2]))for(const d of options([0,3,4]))for(const x of [2,3])for(let mask=0;mask<32;mask++){
  let cs=[c,d],r=robust(cs,5,x,mask);
  for(const order of [[0,1,2,3,4],[4,3,2,1,0],[1,3,0,4,2]]){
   const t=game(cs,5,x,mask,order);assert(r===t,"forest quantified mismatch");checks++;if(t)truths++;else falses++;
   if(!cs.some(q=>(mask>>q.a)&1)){leafOnly++;if((mask&1)&&c.s!==d.s)mixedUniversal++}
  }
 }
 const cy=[{s:1,a:2,b:0,c:1},{s:-1,a:3,b:0,c:1}];
 assert(game(cy,4,2,1,[0,1,2,3]),"forall-exists cyclic");
 assert(!game(cy,4,2,1,[1,0,2,3]),"exists-forall cyclic");
 assert(!robust(cy,4,2,1),"static cyclic failure");
 return {checks,truths,falses,leafOnly,mixedUniversal,cyclic:{forallExists:true,existsForall:false,static:false}}
}
console.log(JSON.stringify(quantifiedCheck(),null,2));
