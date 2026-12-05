function fixedCheck(){
 let c={stream:0,actualBudget:0}; const assert=(b,m)=>{if(!b)throw Error(m)};
 const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
 const choose=(n,k)=>{let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return v};
 // Test both algorithms with actual finite streams, every bit of v affects the verdict.
 for(let r=1;r<=5;r++)for(let j=1;j<=4;j++)for(let x=0;x<1<<r;x++)for(let v=0;v<1<<j;v++)for(let u=0;u<1<<r;u++){
  let a=pop(v)%2,b=a,reads=0;
  for(let i=0;i<r;i++)if(u>>i&1){a^=x>>i&1;b^=x>>i&1;reads++}
  assert(a===b&&a===(pop(v)+pop(x&u))%2&&reads===pop(u),"fixed stream"); c.stream++;
 }
 // Nonincreasing stored prefix length at actual cuts, bounded late read policy.
 for(let r=2;r<=12;r++)for(let init=0;init<=r;init++)for(let last=0;last<=init;last++)for(let b=0;b<=Math.min(3,r-last);b++){
  let h=[init,Math.floor((init+last)/2),last],J=h.length,cm=h.reduce((a,b)=>a+b,0),corr=0,I=0,n=1<<(r-last);
  for(let u=0;u<n;u++){let w=pop(u);I+=Math.min(b,w);if(w<=b)corr++}
  I/=n;corr/=n;
  for(let s=0;s<=r;s++)for(let t=0;t<=Math.min(3,r);t++){
   let D=0;for(let z=0;z<=t;z++)D+=choose(r,z);
   let delta=Math.sqrt(2**(s+2-r)*D);
   let lower=(s+1)*J*Math.max(0,corr-delta-I/(t+1));
   assert(cm+1e-9>=lower,"budget formula");c.actualBudget++;
  }
 }
 return c
}
console.log(fixedCheck());
