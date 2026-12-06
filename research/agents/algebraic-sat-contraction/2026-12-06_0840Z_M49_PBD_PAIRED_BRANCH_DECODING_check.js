"use strict";
// Exact integer checks; finite controls only.
function checks(){
  const ok=(b)=>{if(!b)throw new Error("assertion failed")};
  const rat=(n,d=1)=>d<0?[-n,-d]:[n,d];
  const cmp=(a,b)=>a[0]*b[1]-b[0]*a[1];
  const plus=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
  function value(M){
    const [a,b,c,d]=M, P=[[0,1],[1,1]];
    const den=a-c-b+d;
    if(den!==0){const x=rat(d-c,den);if(cmp(x,[0,1])>=0&&cmp(x,[1,1])<=0)P.push(x)}
    let best=[-1,1];
    for(const [n,k] of P){
      const v0=rat(c*k+(a-c)*n,k),v1=rat(d*k+(b-d)*n,k);
      const z=cmp(v0,v1)<0?v0:v1;
      if(cmp(z,best)>0)best=z;
    }
    return best;
  }
  let matrix=0, margins=0, decodes=0, cubes=0, quadratic=0, phase2=0;
  for(let a=0;a<=4;a++)for(let b=0;b<=4;b++)for(let c=0;c<=4;c++)for(let d=0;d<=4;d++){
    ok(cmp(plus(value([a,b,c,d]),value([4-a,4-c,4-b,4-d])),[4,1])===0);matrix++;
  }
  for(let side=0;side<2;side++)for(let u=0;u<=256;u++)for(let v=0;v<=256;v++){
    const hi=side?v:u,lo=side?u:v;
    if(1000*hi<371*256 || 2000*(hi+lo)>1391*256)continue;
    ok(2000*(hi-lo)>=93*256 && hi>lo);margins++;
  }
  for(let x=0;x<256;x++){
    let y=0;
    for(let i=0;i<8;i++){
      const f=(x>>i)&1,hi=128,lo=(x+i)%20;
      const u0=f?lo:hi,u1=f?hi:lo;
      ok(1000*Math.max(u0,u1)>=371*256&&2000*(u0+u1)<=1391*256);
      y|=Number(u1>u0)<<i;
    }
    ok(x===y);decodes++;
  }
  const bit=(x,i)=>(x>>i)&1;
  const f3=x=>Number((x&7)===7);
  function det(a,b,c){
    return (bit(a,0)*bit(b,1)*bit(c,2))^(bit(a,0)*bit(b,2)*bit(c,1))^(bit(a,1)*bit(b,0)*bit(c,2))^(bit(a,1)*bit(b,2)*bit(c,0))^(bit(a,2)*bit(b,0)*bit(c,1))^(bit(a,2)*bit(b,1)*bit(c,0));
  }
  let sum=0,invertible=0;
  for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let c=0;c<8;c++){
    const dd=det(a,b,c);sum+=1-2*dd;invertible+=dd;
    for(let x=0;x<8;x++){
      let z=0;
      for(let j=0;j<8;j++)z^=f3(x^(j&1?a:0)^(j&2?b:0)^(j&4?c:0));
      ok(z===dd);cubes++;
    }
  }
  ok(sum===176&&invertible===168);
  function monomialMask(x,n){
    let mask=1,j=1;
    for(let i=0;i<n;i++)mask|=bit(x,i)<<j++;
    for(let i=0;i<n;i++)for(let k=i+1;k<n;k++)mask|=(bit(x,i)&bit(x,k))<<j++;
    return mask;
  }
  function parity(x){let z=0;while(x){z^=1;x&=x-1}return z}
  const checkCorr=(a,n,m)=>{
    let corr=0;
    for(let x=0;x<(1<<n);x++){
      let f=0;for(let i=0;i<m;i++)f^=f3(x>>(3*i));
      corr+=1-2*(f^parity(a&monomialMask(x,n)));
    }
    ok(BigInt(Math.abs(corr))**8n*32n**BigInt(m)<=BigInt(1<<n)**8n*11n**BigInt(m));
    return Math.abs(corr);
  };
  let max=0;
  for(let a=0;a<128;a++){max=Math.max(max,checkCorr(a,3,1));quadratic++}
  ok(max===6);
  let seed=123456789;
  for(let a=0;a<2048;a++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;checkCorr(seed&((1<<22)-1),6,2);phase2++}
  return {matrix_duality:matrix,margin_grid:margins,source_decodes:decodes,cubic_derivative_checks:cubes,one_block_quadratic_correlations:quadratic,two_block_sampled_correlations:phase2,failures:0};
}
console.log(JSON.stringify(checks(), null, 2));
