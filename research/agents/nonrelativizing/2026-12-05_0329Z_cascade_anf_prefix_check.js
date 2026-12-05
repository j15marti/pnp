"use strict";
function anfCheck(){
 let checks=0,seed=45277;
 const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 function fast(m,monos,t){
   if(t===2**m)return monos.reduce((a,x)=>a^Number(x===2**m-1),0);
   let out=0;
   for(let j=m-1;j>=0;j--)if(t&(1<<j)){
     const free=(1<<j)-1,fixedOne=(t>>>(j+1))<<(j+1),fixedZero=((1<<m)-1)^free^fixedOne;
     for(const x of monos)out^=Number((x&fixedZero)===0&&(x&free)===free);
   }
   return out;
 }
 for(let m=1;m<=9;m++)for(let k=0;k<100;k++){
   const monos=Array.from({length:1+(next()%30)},()=>next()%(1<<m));
   let acc=0;
   for(let t=0;t<=2**m;t++){
     if(fast(m,monos,t)!==acc)throw Error(`m=${m} t=${t}`);checks++;
     if(t<2**m)for(const x of monos)acc^=Number((x&t)===x);
   }
 }
 return checks;
}
console.log(anfCheck());
