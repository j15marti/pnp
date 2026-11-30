'use strict';
function joint(){
let checks=0,words=0,properMarginals=0;
for(let b of [3,4,5,6]){
let hist=[[],[]];
for(let s=0;s<2;s++){let H=Array(2**(2*b)).fill(0);for(let x=0;x<2**(3*b);x++){let m=0;for(let i=0;i<b;i++){let a=(x>>(3*i))&1,d=(x>>(3*i+1))&1,c=(x>>(3*i+2))&1,p=(x>>(3*((i+b-1)%b)+2))&1;if(a===d&&d===p)m|=1<<(2*i);if(a===d&&d===(c^Number(s&&i===0)))m|=1<<(2*i+1)}H[m]++;words++}hist[s]=H}
let diff=hist[0].map((x,i)=>x-hist[1][i]);for(let i=0;i<diff.length;i++){let p=0;for(let j=0;j<2*b;j++)p+=(i>>j)&1;if(diff[i]!==2*((p%2)?-1:1))throw Error("joint signed difference");checks++}
for(let j=0;j<2*b;j++)for(let i=0;i<diff.length;i++)if(!(i&(1<<j))){if(diff[i]+diff[i|(1<<j)]!==0)throw Error("proper marginal");properMarginals++}
}
return {words,checks,properMarginals};
}
console.log(JSON.stringify(joint(),null,2));
