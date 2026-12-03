"use strict";
function weightedCheck(){
 let checks=0,recursive=0,seed=417;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 for(let trial=0;trial<4000;trial++){
   const H=2+rand(15), W=[0];for(let i=0;i<H;i++)W.push(W.at(-1)+1+rand(50));
   const cuts=[0,...Array.from({length:H-1},(_,j)=>j+1).filter(()=>rand(2)),H];
   const gap=Math.max(...cuts.slice(1).map((x,i)=>W[x]-W[cuts[i]]));
   function split(s,t,b){let out=[s];for(let j=1;j<b;j++){
     const target=b*W[s]+j*(W[t]-W[s]);let p=s;
     for(const c of cuts)if(s<c&&c<t&&b*W[c]<=target)p=c;
     if(p!==out.at(-1))out.push(p);
   }out.push(t);return out}
   for(let s=0;s<H;s++)for(let t=s+1;t<=H;t++)for(let b=2;b<=5;b++){
     const out=split(s,t,b), M=W[t]-W[s];
     if(out.length>b+1||out.some((v,j)=>j>0&&(v<=out[j-1]||b*(W[v]-W[out[j-1]])>M+b*gap)))throw Error("weighted rounding");checks++;
   }
   let a=[0,H],prod=1;for(let r=0;r<4;r++){
      const b=2+rand(4);prod*=b;const next=[a[0]];
      for(let j=1;j<a.length;j++)next.push(...split(a[j-1],a[j],b).slice(1));
      a=next;if(a.some((v,j)=>j>0&&prod*(W[v]-W[a[j-1]])>W[H]+2*prod*gap))throw Error("recursive bound");recursive++;
   }
 }
 return {checks,recursive};
}
console.log(JSON.stringify(weightedCheck()));
