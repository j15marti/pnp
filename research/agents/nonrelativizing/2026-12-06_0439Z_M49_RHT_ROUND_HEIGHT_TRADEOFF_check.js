// M49-RHT finite controls. Run: node this_file.js
"use strict";
const assert = require("node:assert/strict");
let local=0,gameCases=0,restrictionCases=0,correlationCases=0,parameterCases=0;
function parity(x){let p=0;while(x){p^=x&1;x>>>=1;}return p;}
function check(x){if(!x)throw Error("assertion failed");}
for(let k=2;k<=8;k++)for(let y=0;y<(1<<k);y++)for(let v=0;v<(1<<k);v++){
  const correct=parity(y)===parity(v);
  if(!correct)check((y^v)!==0);
  for(let i=0;i<k;i++){
    const nextCorrect=((y>>i)&1)===(1^((v>>i)&1));
    if(y===v)check(!nextCorrect);
    if(nextCorrect)check(((y^v)>>i)&1);
    local++;
  }
}
function win(k,s,depth,y,claim,memo){
  const key=[k,s,depth,y,claim].join(",");
  if(memo.has(key))return memo.get(key);
  let ans;
  if(depth===0)ans=parity(y)===claim;
  else{
    const sub=s*k**(depth-1),mask=(1<<sub)-1;
    ans=false;
    for(let v=0;v<(1<<k);v++)if(parity(v)===claim){
      let all=true;
      for(let i=0;i<k;i++)if(win(k,s,depth-1,(y>>>(i*sub))&mask,1^((v>>i)&1),memo)){all=false;break;}
      if(all){ans=true;break;}
    }
  }
  memo.set(key,ans);return ans;
}
for(const [k,s,d] of [[2,1,1],[2,1,2],[2,1,3],[2,2,3],[3,1,2],[4,1,2]]){
  let memo=new Map();
  for(let y=0;y<(1<<(s*k**d));y++)for(let claim=0;claim<2;claim++){
    check(win(k,s,d,y,claim,memo)===(parity(y)===claim));gameCases++;
  }
}
// Restriction correlation: p=1/3 => ternary choices exactly uniform.
for(let f=0;f<256;f++){
  let sum=0,global=0;
  for(let y=0;y<8;y++)global+=((f>>y)&1)===parity(y)?1:-1;
  for(let r=0;r<27;r++){
    let tmp=r,free=0,fixed=0,bits=0;
    for(let i=0;i<3;i++){const v=tmp%3;tmp=Math.floor(tmp/3);if(v===2)free|=1<<i;else {fixed|=v<<i;bits|=1<<i;}}
    const ys=[];for(let y=0;y<8;y++)if((y&bits)===fixed)ys.push(y);
    let corr=0;for(const y of ys)corr+=((f>>y)&1)===parity(y)?1:-1;
    sum+=8*corr/ys.length;
    // If function depends on <=1 free bit, it is a depth <=1 decision tree.
    const dep=[];for(let i=0;i<3;i++)if(free&(1<<i))if(ys.some(y=>((f>>y)&1)!==((f>>(y^(1<<i)))&1)))dep.push(i);
    if(ys.length>=4&&dep.length<=1){check(corr===0);correlationCases++;}
    restrictionCases++;
  }
  check(sum===27*global);
}
for(let R=1;R<=6;R++)for(let h=1;h<=100;h++){
  const m=2*R,L=Math.ceil(Math.log2(16*m*(m+1))+m*h);
  check((m-1)*2**(-L+m*h)* (m+1)<=1/16);
  const s=17;
  const p=1/(10*s)*(1/(10*L))**(m-2)/(80*L);
  check(Math.abs(p*(8*10**m*s*L**(m-1))-1)<1e-12);
  parameterCases++;
}
console.log({local,gameCases,restrictionCases,correlationCases,parameterCases});
