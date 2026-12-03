function check(){
  const mod=(a,q)=>((a%q)+q)%q;
  function wt(z,i,q){let p=1;for(let j=0;j<z.length;j++)p=mod(p*((i>>(z.length-1-j)&1)?z[j]:1-z[j]),q);return p}
  function mle(table,z,q){let a=0;for(let i=0;i<table.length;i++)a=mod(a+table[i]*wt(z,i,q),q);return a}
  let splits=0,adaptive=0,threshold=0,nonlinear=0;
  for(const n of [1,2]){
    const M=2**n, arity=n+2;
    for(let x=0;x<2**M;x++)for(let y=0;y<2**M;y++){
      const X=Array.from({length:M},(_,i)=>(x>>i)&1),Y=Array.from({length:M},(_,i)=>(y>>i)&1);
      // Raw tag 0 contains both private halves; all other entries public.
      const C=Array.from({length:2*M},(_,i)=>((i*i+3*i+1)>>1)&1);
      const F=[...X,...Y,...C], A=[...X,...Array(3*M).fill(0)], B=[...Array(M).fill(0),...Y,...Array(2*M).fill(0)], P=[...Array(2*M).fill(0),...C];
      for(const q of [3,5]){
        for(let j=0;j<q**arity;j++){
          let a=j;const z=Array.from({length:arity},()=>{const b=a%q;a=Math.floor(a/q);return b});
          const v=mle(F,z,q), v2=mod(mle(A,z,q)+mle(B,z,q)+mle(P,z,q),q);
          if(v!==v2)throw Error("split");splits++;
        }
        let v=0,v2=0;for(let step=0;step<8;step++){
          const coord=prev=>Array.from({length:arity},(_,i)=>mod(prev*(i+1)+step+i,q));
          v=mle(F,coord(v),q);const z=coord(v2);v2=mod(mle(A,z,q)+mle(B,z,q)+mle(P,z,q),q);
          if(v!==v2)throw Error("adaptive");adaptive++;
        }
      }
    }
  }
  for(let s=2;s<=7;s++)for(let m=3;m<=80;m++)for(let t=0;t<m;t++){
    if(BigInt(t+2)**BigInt(s)<BigInt(m)**BigInt(s)&&!(t+2<m))throw Error("threshold");
    if(BigInt(t+2)**BigInt(s)>=BigInt(m)**BigInt(s)&&t+2<m)throw Error("threshold2");
    threshold++;
  }
  // One padded decoder can read a bit from each half and AND them;
  // its mixed difference is nonzero, ruling out additive splitting in every prime field.
  for(const q of [2,3,5,7,11,13,17,19]){
    const f=(x,y)=>x*y;
    if(mod(f(1,1)-f(1,0)-f(0,1)+f(0,0),q)===0)throw Error("mixed difference");nonlinear++;
  }
  return {splits,adaptive,threshold,nonlinear,failures:0};
}
console.log(JSON.stringify(check()));
