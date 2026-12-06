"use strict";
function checkTrie(){
let count=0;for(let n=1;n<=4;n++){let B=1<<n;let best=Array(B+1).fill(Infinity);
for(let mask=1;mask<(1<<B);mask++){let nodes=new Set(),k=0;for(let i=0;i<B;i++)if((mask>>i)&1){k++;for(let u=B+i;u;u>>=1)nodes.add(u);}
let lower=0;for(let j=0;j<=n;j++)lower+=Math.ceil(k/(1<<j));if(nodes.size<lower)throw Error("trie lower");best[k]=Math.min(best[k],nodes.size);count++;}
for(let k=1;k<=B;k++){let lower=0;for(let j=0;j<=n;j++)lower+=Math.ceil(k/(1<<j));if(best[k]!==lower)throw Error("attainment");count++;}
}
return count;
}
console.log(checkTrie());
