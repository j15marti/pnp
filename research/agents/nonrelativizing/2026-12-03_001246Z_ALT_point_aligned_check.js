"use strict";
function pointAlignedCheck(){
 const U=[0,1], sets=[0,1,2,3], mem=(S,t)=>!!(S&(1<<t));
 const img=(R,S)=>{let T=0;for(const i of U)if(mem(S,i))for(const j of U)if(R&(1<<(2*i+j)))T|=1<<j;return T};
 let seed=1937;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 let checks=0,splitBanks=0,wrongStart=0,wrongStartFailures=0;
 const targets=["E","NE","M","NM","R","NR"];
 const truth=(S,type,B)=>type==="E"?S===B:type==="NE"?S!==B:type==="M"?mem(S,B):type==="NM"?!mem(S,B):type==="R"?!!(S&B):!(S&B);
 for(let trial=0;trial<360;trial++){
  const H=3+rand(5), rel=Array.from({length:H},()=>rand(16)), A=rand(4);
  const orbit=[A];for(const R of rel)orbit.push(img(R,orbit.at(-1)));
  const fam=Array.from({length:H+1},(_,i)=>sets.filter(S=>S===orbit[i]?rand(5)!==0:rand(3)===0));
  fam[0]=[A];fam[H]=[];const cuts=[0,...Array.from({length:H-1},(_,j)=>j+1).filter(i=>fam[i].includes(orbit[i])),H];
  const gap=Math.max(...cuts.slice(1).map((x,i)=>x-cuts[i]));
  const memo=new Map();
  const direct=(s,t,S)=>{for(let i=s;i<t;i++)S=img(rel[i],S);return S};
  function game(s,t,S,type,B,pol,r){
   const key=[s,t,S,type,B,pol,r].join(",");if(memo.has(key))return memo.get(key);
   if(!r||t-s<=1)return truth(direct(s,t,S),type,B);
   const cap=Math.ceil((t-s)/2)+gap;
   const banks=[];if(t-s<=cap)banks.push([t,S]);for(let j=s+1;j<t;j++)if(j-s<=cap&&t-j<=cap)for(const C of fam[j])banks.push([j,C]);
   function evaluate([j,C]){
    if(j<t)splitBanks++;
    const childPol=1-pol;
    const local=j===t?pol===0:game(s,j,S,pol===0?"E":"NE",C,childPol,r-1);
    const ss=j===t?s:j, SS=j===t?S:C;
    const last=(tp,bb)=>game(ss,t,SS,tp,bb,childPol,r-1);
    const end=type==="E"?U.every(v=>last(mem(B,v)?"M":"NM",v)):
      type==="NE"?U.some(v=>last(mem(B,v)?"NM":"M",v)):last(type,B);
    return pol===0?(local&&end):(local||end);
   }
   const ans=pol===0?banks.some(evaluate):banks.every(evaluate);memo.set(key,ans);return ans;
  }
  for(let s=0;s<H;s++)for(let t=s+1;t<=H;t++)for(const type of targets)for(const B of (type==="M"||type==="NM"?U:sets))for(const pol of [0,1])for(const r of [1,2,3]){
    const ans=game(s,t,orbit[s],type,B,pol,r), expected=truth(orbit[t],type,B);
    if(ans!==expected)throw Error(JSON.stringify({trial,s,t,type,B,pol,r,ans,expected,rel,orbit,fam,gap}));checks++;
    const S=(orbit[s]+1)%4;wrongStart++;if(game(s,t,S,type,B,pol,r)!==truth(direct(s,t,S),type,B))wrongStartFailures++;
  }
 }
 return {checks,splitBanks,wrongStart,wrongStartFailures,seed};
}
console.log(JSON.stringify(pointAlignedCheck()));
