// RSC-1 exact finite semantics; node, no dependencies.
const bit=(x,i)=>(x>>i)&1;
const val=(m,u,v)=>bit(m,2*u+v);
const truth=Array.from({length:16},(_,m)=>[0,1].some(u=>[0,1].every(v=>val(m,u,v)))?1:0);
let cases=0,checks=0,errors=0,badWithoutCommit=0;
for(let m0=0;m0<16;m0++)for(let m1=0;m1<16;m1++)for(let m2=0;m2<16;m2++){
 const a0=truth[m0],a1=truth[a0?m2:m1],genuine=2*a0+a1;
 const feasible=[];
 for(let b0=0;b0<2;b0++)for(let b1=0;b1<2;b1++){
  const qs=[m0,b0?m2:m1],bs=[b0,b1];let ok=false;
  for(let w0=0;w0<2;w0++)for(let w1=0;w1<2;w1++){
   const ws=[w0,w1];let good=true;
   // exists transcript and first positive witnesses; forall selector and universal bit;
   // exists residual bit on the negative polarity.
   for(let i=0;i<2;i++)for(let z=0;z<2;z++){
    if(bs[i]) good=good&&!!val(qs[i],ws[i],z);
    else good=good&&[0,1].some(v=>!val(qs[i],z,v));
   }
   ok=ok||good;
  }
  if(ok)feasible.push(2*b0+b1);
 }
 for(let out=0;out<16;out++){
  cases++;
  for(let target=0;target<2;target++){
   const got=feasible.some(t=>bit(out,t)===target);
   checks++;
   if(got!==(bit(out,genuine)===target))errors++;
  }
 }
 if(feasible.length!==1||feasible[0]!==genuine)errors++;
}
for(let m=0;m<16;m++) if(truth[m]===0 && [0,1].every(v=>[0,1].some(u=>val(m,u,v)))) badWithoutCommit++;
console.log(JSON.stringify({cases,checks,errors,badWithoutCommit,example:9}));
if(errors!==0||badWithoutCommit!==2)process.exit(1);
