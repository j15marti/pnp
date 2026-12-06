// FRC-SOI-NPC finite analogues; run with node. No claim of asymptotic verification.
"use strict";
let checks={matrices:0,sound:0,contradictions:0,padded:0,histories:0};
const lens=[0,1,1];
for(let mask=0;mask<2**18;mask++){
  const C=(x,p,d)=>(mask>>((x*3+p)*2+d))&1;
  const k=Array.from({length:3},(_,x)=>{
    let best=2;
    for(let p=0;p<3;p++)
      if(!C(x,p,0)&&!C(x,p,1))best=Math.min(best,lens[p]);
    return best;
  });
  let xstar=k.indexOf(Math.max(...k));
  checks.matrices++;
  // Program 1 denotes the hypothetical optimizer, whose output is xstar.
  // These matrices violate its required nonproduction soundness.
  if(C(xstar,1,0)||C(xstar,1,1)){checks.contradictions++;continue}
  checks.sound++;
  if(k.some(v=>v>1))throw Error("finite hitting failure");
}
for(let m=1;m<=12;m++)for(let d=0;2*d+1<=m;d++)for(let p=0;p<2**d;p++){
  let cnt=0;
  const prefix=((2**d-1)*2)*2**d+p;
  for(let r=0;r<2**m;r++)if(Math.floor(r/2**(m-2*d-1))===prefix)cnt++;
  if(cnt!==2**(m-2*d-1))throw Error("padding");
  checks.padded++;
}
for(let F=0;F<16;F++)for(let s=0;s<2;s++)for(let B=0;B<5;B++)for(let hist=0;hist<2**(B+1);hist++){
  let valid=(hist&1)===s,state=s;
  for(let i=0;i<B;i++){
    const a=(hist>>i)&1,b=(hist>>(i+1))&1,f=(F>>a)&1;
    valid=valid&&b===f;
    state=(F>>state)&1;
  }
  if(valid&&((hist>>B)&1)!==state)throw Error("history");
  let expected=hist&1,exact=s===expected;
  for(let i=0;i<B;i++)exact=exact&&((hist>>(i+1))&1)===((F>>((hist>>i)&1))&1);
  if(exact!==valid)throw Error("local");
  checks.histories++;
}
console.log(checks);
