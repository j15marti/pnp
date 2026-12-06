// M49-AFB finite controls, Node.js; not an asymptotic proof.
"use strict";
function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
{
let checks=0, flats=0, best=1, fullBest=1;
for(let f=0;f<256;f++){
 let worst=0,wfull=0;
 for(let a=0;a<8;a++)for(let b=0;b<2;b++){
  if(a===0&&b===1)continue;
  const F=Array.from({length:8},(_,i)=>i).filter(x=>parity(a&x)===b);
  const pred=Array.from({length:16},(_,i)=>F.map(x=>parity((i>>1)&x)^(i&1)));
  const corr=pred.map(p=>p.reduce((s,y,i)=>s+(y===((f>>F[i])&1)?1:-1),0));
  const M=Math.max(...corr.map(Math.abs));worst=Math.max(worst,M/F.length);if(a===0)wfull=M/F.length;
  for(let i=0;i<16;i++)for(let j=i;j<16;j++){
   let signed=0;for(let k=0;k<F.length;k++)if(pred[i][k]===pred[j][k])signed+=pred[i][k]===((f>>F[k])&1)?1:-1;
   if(2*signed!==corr[i]+corr[j]||Math.abs(signed)>M)throw Error("completion");
   checks++;
  }
  flats++;
 }
 best=Math.min(best,worst);fullBest=Math.min(fullBest,wfull);
}
console.log({checks,flats,bestMaxCorrelationAllFlats:best,bestMaxCorrelationFullCube:fullBest});
}
{
let seed=123;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};let runs=0,leaves=0,triples=0;
for(let n=3;n<=7;n++)for(let r=0;r<100;r++){
 const g=r%4,s=(r>>2)%3,q=(r>>4)%3;
 let cells=[Array.from({length:1<<n},(_,x)=>({x,v:x}))];
 for(let j=0;j<g;j++){
  const a=rng()&((1<<(n+j))-1),b=rng()&((1<<(n+j))-1),c=rng()&1,d=rng()&1;
  cells=cells.flatMap(C=>[0,1].map(z=>C.filter(t=>(parity(t.v&a)^c)===z).map(t=>({x:t.x,v:t.v|((z&(parity(t.v&b)^d))<<(n+j))}))).filter(C=>C.length));
 }
 for(let j=0;j<s;j++){let a=rng()&((1<<(n+g))-1);cells=cells.flatMap(C=>[0,1].map(z=>C.filter(t=>parity(t.v&a)===z))).filter(C=>C.length)}
 for(let j=0;j<q;j++)cells=cells.flatMap(C=>{const a=rng()&((1<<n)-1);return [0,1].map(z=>C.filter(t=>parity(t.x&a)===z)).filter(C=>C.length)});
 for(const C of cells){let anchor=C[0].x,V=new Set(C.map(t=>t.x^anchor));if(C.length<2**Math.max(0,n-g-s-q))throw Error("size");for(const x of V)for(const y of V){if(!V.has(x^y))throw Error("affine");triples++}leaves++}
 runs++;
}
console.log({runs,leaves,closureChecks:triples});
}
