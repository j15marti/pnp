// Finite semantics only; not an asymptotic machine simulation.
function check() {
 let seed=20261204>>>0;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 let windowCases=0, spliceCases=0, seeds=0, localMatches=0;
 const assert=(x)=>{if(!x)throw Error("assert")};
 for(let i=0;i<3000;i++){
  const T=1+rand(80),L=1+rand(100),out=Array.from({length:T},()=>rand(3)===0?1:0);
  let sum=0;const counts=Array(T).fill(0);
  for(let t=1-L;t<T;t++){let b=0;for(let j=Math.max(t,0);j<Math.min(T,t+L);j++){b+=out[j];counts[j]++}sum+=b}
  assert(counts.every(x=>x===L));assert(sum===L*out.reduce((a,b)=>a+b,0));windowCases++;
 }
 const bits=(v,k)=>v.toString(2).padStart(k,"0");
 for(let M=9;M<=13;M++)for(let L=6;L<=M;L++){
  const d=1,w=Math.ceil(Math.log2(M)),H=w+2,range=new Set;
  const segment=(state,b)=>{let s="";for(let j=0;j<b;j++){s+=String((state>>1)&1);state=(state+1)%4}return s};
  const insert=(offset,seg,rest)=>rest.slice(0,offset)+seg+rest.slice(offset);
  for(let code=0;code<2**(M-d);code++){
    const x=bits(code,M-d),offset=parseInt(x.slice(0,w),2),state=parseInt(x.slice(w,H),2),b=Math.min(L,M-offset),rest=x.slice(H);
    let y="0".repeat(M);
    if(offset<M&&b>=0&&rest.length>=M-b)y=insert(offset,segment(state,b),rest.slice(0,M-b));
    assert(y.length===M);range.add(y);seeds++;
  }
  assert(range.size<=2**(M-d));
  for(let y=0;y<2**M;y++){
   const s=bits(y,M);
   for(let offset=0;offset<M;offset++)for(let state=0;state<4;state++){
    const b=Math.min(L,M-offset);
    if(b>=H+d&&s.slice(offset,offset+b)===segment(state,b)){localMatches++;assert(range.has(s))}
    spliceCases++;
   }
  }
 }
 return {windowCases,spliceCases,seeds,localMatches,failures:0};
}
console.log(check());
