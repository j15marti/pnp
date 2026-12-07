// M49-RCE: exact signed extension checker. Node.js, no dependencies.
"use strict";
function run(){
 let cases=0, checks=0, cubeRows=0;
 const assert=(b)=>{checks++;if(!b)throw Error("mismatch");};
 for(let n=1;n<=3;n++){
  const L=1<<n,m=n+1,D=2*m+1, total=1<<D;
  const wt=Array.from({length:total},(_,v)=>{
   let w=1n; for(let i=0;i<D;i++)w*=((v>>i)&1)?2n:-1n; return w;
  });
  for(let f=0;f<(1<<L);f++){
   let C=0; for(let x=0;x<L;x++)C+=(f>>x)&1;
   for(let K=0;K<L;K++){
    let sum=0n, A0=0,A1=0; 
    for(let v=0;v<total;v++){
     cubeRows++;
     const t=v&1, z=(v>>1)&((1<<m)-1), y=(v>>(m+1))&((1<<m)-1);
     const ok=(z^y)===((1<<m)-1) && (t ? z<L && ((f>>z)&1) : z<2*K+1);
     if(ok){sum+=wt[v];if(t)A1++;else A0++;}
    }
    const norm=sum/((-2n)**BigInt(m));
    assert(A0===2*K+1);assert(A1===C);
    assert(sum===((-2n)**BigInt(m))*BigInt(2*C-2*K-1));
    assert((norm>0n)===(C>K));assert(norm!==0n);cases++;
   }
  }
 }
 // A polynomial-degree, noncanonical CNF extension can disagree off cube.
 for(let x=0;x<2;x++)for(let y=0;y<2;y++){
  assert((1-(1-x)*(1-y))*(1-x*(1-y))===y);
 }
 assert((1-(1-2)*(1-2))*(1-2*(1-2))===0);
 // normalized canonical extension is y, hence value 2 at (2,2).
 return {cases,checks,cubeRows};
}
if(typeof module!=="undefined")console.log(JSON.stringify(run()));
