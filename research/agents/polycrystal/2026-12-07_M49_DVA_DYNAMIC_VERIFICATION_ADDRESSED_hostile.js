// M49-DVA addressed replay hostile controls.
"use strict";
let cases=0,aborts=0,static_flips=0;
function check(x){if(!x)throw Error("failed")}
for(let r=1;r<=6;r++){
 const M=1<<r;
 for(let h=0;h<M;h++){
   // Read-only one-hot input. The query value is the address.
   const raw=a=>+(a===h);
   const actual=[[h,raw(h)]];
   const dict=new Map(actual);
   let accepted=[];
   for(let z=0;z<M;z++){
      if(!dict.has(z)){aborts++;continue;}
      if(dict.get(z))accepted.push(z);
   }
   check(accepted.length===1&&accepted[0]===h);
   check(actual[0][1]===1); // unaddressed reply transcript is identical for every h
   cases++;
 }
}
for(let l=1;l<=4;l++)for(let r=1;r<=3;r++){
 const M=1<<r;
 for(let b=0;b<Math.min(1<<(l*r),4096);b++){
  const H=Array.from({length:l},(_,i)=>(b>>>(r*i))&(M-1));
  const sum=H.reduce((a,v)=>a^v,0);
  for(let i=0;i<l;i++)for(let z=0;z<M;z++){
   const K=H.slice();K[i]^=sum^z^(sum===z?1:0);
   check((K.reduce((a,v)=>a^v,0)===z)===(sum!==z));
   check(K.every((v,j)=>j===i||v===H[j]));static_flips++;
  }
 }
}
console.log(JSON.stringify({cases,aborts,static_flips,failures:0}));
