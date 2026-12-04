"use strict";
function checkIP(){
  let rectangles=0,patterns=0,missing=0,nontrivialMissing=0,points=0;
  const assert=(x,s)=>{if(!x)throw Error(s)};
  const parity=x=>{let p=0;while(x){p^=x&1;x>>>=1}return p};
  let seed=20261204;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let K=1;K<=4;K++){
    const M=2*K,N=1<<M,mask=(1<<K)-1,delta=(1+2**(-K/2))**2-1;
    const ip=(a,b)=>{const x=a&b;return (parity(x&mask)<<1)|parity(x>>K)};
    const test=(A,B)=>{
      const cnt=[0,0,0,0],alpha=A.length*B.length/(N*N);
      for(let a of A)for(let b of B){cnt[ip(a,b)]++;points++}
      for(let w=0;w<4;w++){
        assert(Math.abs(4*cnt[w]/(N*N)-alpha)<=delta*Math.sqrt(alpha)+1e-12,"Fourier rectangle bound");
        if(!cnt[w]){
          missing++;if(delta<1)nontrivialMissing++;
          assert(alpha<=delta*delta+1e-12,"missing-pattern mass");
        }
        patterns++;
      }
      rectangles++;
    };
    const range=Array.from({length:N},(_,i)=>i);
    if(K===1)for(let a=1;a<16;a++)for(let b=1;b<16;b++)test(range.filter(x=>(a>>x)&1),range.filter(x=>(b>>x)&1));
    for(let j=0;j<200;j++){
      const a=Math.floor(rand()*N),b=Math.floor(rand()*N),c=Math.floor(rand()*N),d=Math.floor(rand()*N);
      const A=range.filter(x=>j%2?((x&a)===(b&a)):rand()<.2);
      const B=range.filter(x=>j%3?((x&c)===(d&c)):rand()<.4);
      if(A.length&&B.length)test(A,B);
    }
    test(range.filter(x=>(x&mask)===0),range);
  }
  return {rectangles,patterns,missing,nontrivialMissing,points,discrepancies:0};
}
console.log(JSON.stringify(checkIP()));
