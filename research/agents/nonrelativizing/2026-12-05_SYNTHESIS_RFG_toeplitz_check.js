'use strict';
function checkToeplitz(){
  let rank=0,pairs=0;
  function parity(x){let b=0;while(x){b^=1;x&=x-1}return b}
  function mv(m,d,v){let y=0;for(let i=0;i<m;i++){let r=0;for(let j=0;j<m;j++)r|=((d>>(m-1+i-j))&1)<<j;y|=parity(r&v)<<i}return y}
  for(let m=1;m<=4;m++){let q=1<<m,dn=1<<(2*m-1);
    for(let v=1;v<q;v++){let hist=Array(q).fill(0);for(let d=0;d<dn;d++)hist[mv(m,d,v)]++;if(!hist.every(x=>x===dn/q))throw Error("nonuniform difference");rank++}
    for(let v=0;v<q;v++)for(let w=v+1;w<q;w++){let hist=Array(q*q).fill(0);for(let d=0;d<dn;d++)for(let a=0;a<q;a++)hist[(a^mv(m,d,v))*q+(a^mv(m,d,w))]++;if(!hist.every(x=>x===dn/q))throw Error("nonuniform pair");pairs++}
  }
  return {rank,pairs}
}
console.log(checkToeplitz());
