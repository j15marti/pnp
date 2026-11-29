"use strict";
// Exhaustive toy checks, not SAT benchmarks or physical resource measurements.
let profiles=0,offsets=0,checks=0;
for(let t=1;t<=7;t++)for(let code=0;code<3**t;code++){
  let a=[],v=code;
  for(let i=0;i<t;i++){a.push(1+v%3);v=Math.floor(v/3)}
  let C=a.reduce((x,y)=>x+y,0);
  for(let L=1;L<=t+1;L++){
    let sums=Array(L).fill(0);
    for(let j=1;j<t;j++)sums[j%L]+=a[j];
    let r=sums.indexOf(Math.min(...sums)),p=[0];
    for(let j=1;j<t;j++)if(j%L===r)p.push(j);
    p.push(t);
    if(sums[r]*L>C||p.some((v,i)=>i&&v-p[i-1]>L))throw Error("averaging");
    offsets+=L;checks++;
  }
  profiles++;
}
let starts=0,claims=0,transcripts=0,validClaims=0,errors=0;
for(let code=0;code<5**3;code++){
  let f=[],v=code;for(let i=0;i<3;i++){f.push(v%5);v=Math.floor(v/5)}
  for(let start=0;start<3;start++){
    let trueStates=[start];
    while(trueStates.at(-1)<3&&trueStates.length<=5)trueStates.push(f[trueStates.at(-1)]);
    let halt=trueStates.at(-1)>=3,realT=trueStates.length-1;starts++;
    for(let T=1;T<=4;T++)for(let out=3;out<=4;out++){
      claims++;
      for(let L=1;L<=T+1;L++)for(let r=0;r<L;r++){
        let p=[0];for(let j=1;j<T;j++)if(j%L===r)p.push(j);p.push(T);
        for(let mask=0;mask<3**(p.length-2);mask++){
          let states=[start],q=mask;
          for(let j=1;j<p.length-1;j++){states.push(q%3);q=Math.floor(q/3)}states.push(out);
          let valid=true;
          for(let j=1;j<p.length;j++){
            let s=states[j-1];
            for(let k=0;k<p[j]-p[j-1];k++){if(s>=3){valid=false;break}s=f[s]}
            if(s!==states[j])valid=false;
          }
          let truth=halt&&realT===T&&trueStates.at(-1)===out&&p.every((time,i)=>states[i]===trueStates[time]);
          if(valid!==truth)errors++;if(valid)validClaims++;transcripts++;
        }
      }
    }
  }
}
if(errors)throw Error("checkpoint replay");
console.log(JSON.stringify({profiles,offsets,checks,starts,claims,transcripts,validClaims,errors},null,2));
