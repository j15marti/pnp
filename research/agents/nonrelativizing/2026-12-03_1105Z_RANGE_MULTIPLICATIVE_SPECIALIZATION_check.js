"use strict";
function checkMCS(){
 const assert=b=>{if(!b)throw Error("discrepancy")};
 let blocks=0,rankTests=0,directions=0,denseTests=0,normalTests=0;
 const mods=[0,3,7,11,19,37,67];
 let rng=123456789;const rand=n=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng%n};
 function field(m){
  let M=1<<m,mod=mods[m];
  function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&M)a^=mod}return r}
  function tr(a){let r=0;for(let i=0;i<m;i++){r^=a;a=mul(a,a)}assert(r===0||r===1);return r}
  function horner(c,x){let p=0;for(let j=c.length-1;j>=0;j--)p=mul(p,x)^c[j];return tr(p)}
  function block(c,x){let s=Math.ceil(Math.sqrt(c.length)),p=[1];for(let j=1;j<=s;j++)p.push(mul(p[j-1],x));let y=p[s],z=0;
   for(let i=Math.ceil(c.length/s)-1;i>=0;i--){let q=0;for(let j=0;j<s&&i*s+j<c.length;j++)q^=mul(c[i*s+j],p[j]);z=mul(z,y)^q}return tr(z)}
  return {M,mul,tr,horner,block};
 }
 function rank(a){let basis=new Map();for(let v of a){while(v){let i=v.toString(2).length-1;if(basis.has(i))v^=basis.get(i);else{basis.set(i,v);break}}}return basis.size}
 for(let m=1;m<=6;m++){let {M,horner,block}=field(m);for(let t=1;t<=Math.min(M,24);t++)for(let z=0;z<30;z++){let c=Array.from({length:t},()=>rand(M));for(let x=0;x<M;x++){assert(horner(c,x)===block(c,x));blocks++}}}
 for(let m=1;m<=4;m++){let {M,horner}=field(m);for(let t=2;t<=Math.min(M,Math.floor(12/m));t++){
  const len=m*t,C=1<<len,rows=[];
  for(let x=0;x<M;x++){let row=0;for(let i=0;i<len;i++){let c=Array(t).fill(0);c[Math.floor(i/m)]=1<<(i%m);row|=horner(c,x)<<i}rows.push(row)}
  let U=new Set();for(let j=1;j<t;j++){let x=j;do{U.add(x);x=(2*x-1)%(M-1)+1}while(x!==j)}
  let R=rank(rows);assert(R===1+U.size);rankTests++;
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
  let good=0;
  for(let a=0;a<M;a++)for(let b=0;b<C;b++){
   let v=parity(rows[a]&b);let constant=rows.every((r,x)=>r===rows[x^a]&&parity(rows[x^a]&b)===v);
   let expected=a===0&&rows.every(r=>parity(r&b)===parity(rows[0]&b));
   assert(constant===expected);good+=+constant;directions++;
  }
  assert(good===2**(len-R+1));
  // Check every dense subset for 16 seeds; deterministic random exclusions otherwise.
  if(C===16||C===4){
   for(let mask=0;mask<(1<<C);mask++){let S=[];for(let c=0;c<C;c++)if(mask&(1<<c))S.push(c);if(4*S.length<=3*C)continue;
    for(let b=0;b<C;b++){let I=S.filter(c=>mask&(1<<(c^b)));assert(I.length>C/2);
     for(let a=1;a<M;a++){let d=rows[0]^rows[a];assert(d!==0);let v=parity((d&I[0])^(rows[a]&b));assert(I.some(c=>parity((d&c)^(rows[a]&b))!==v));denseTests++}
    }
   }
  }
 }}
 // Exact one-AND functions: kernel of two affine input rows is in linearity space.
 for(let n=1;n<=5;n++){let M=1<<n;const par=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
  for(let a=0;a<M;a++)for(let b=0;b<M;b++)for(let v=0;v<M;v++)if(!par(a&v)&&!par(b&v)){
    const f=x=>par(a&x)&par(b&x);assert(Array.from({length:M},(_,x)=>f(x)^f(x^v)).every(x=>x===0));normalTests++;
  }
 }
 return {blocks,rankTests,directions,denseTests,normalTests,discrepancies:0}
}
console.log(JSON.stringify(checkMCS(),null,2));
