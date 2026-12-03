"use strict";
// Finite discovery completeness check; not a space benchmark.
function run(){
  let seed=123456789;
  function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
  function badTree(rows,n,w,deleted){
    const adj=Array.from({length:n+rows.length},()=>[]);
    rows.forEach((mask,r)=>{if(deleted&(1<<r))return;for(let i=0;i<n;i++)if(mask&(1<<i)){adj[i].push(n+r);adj[n+r].push(i);}});
    for(let v=0;v<adj.length;v++){
      if(v>=n&&(deleted&(1<<(v-n))))continue;
      const seen=[v];
      for(let i=0;i<seen.length;i++){for(const u of adj[seen[i]])if(!seen.includes(u)){seen.push(u);if(seen.length===w+1)return seen;}}
    }
    return null;
  }
  function solve(rows,n,w,s,deleted=0){
    const bad=badTree(rows,n,w,deleted);
    if(!bad)return deleted;
    if(s===0)return null;
    for(const v of bad)if(v>=n){const x=solve(rows,n,w,s-1,deleted|(1<<(v-n)));if(x!==null)return x;}
    return null;
  }
  function count(x){let c=0;while(x){x&=x-1;c++;}return c;}
  let cases=0,brute=0,yes=0;
  for(let t=0;t<4000;t++){
    const n=1+rand()%7,m=rand()%7,w=1+rand()%6,s=rand()%4;
    const rows=Array.from({length:m},()=>rand()&((1<<n)-1));
    const got=solve(rows,n,w,s);let want=false;
    for(let d=0;d<(1<<m);d++)if(count(d)<=s){brute++;if(!badTree(rows,n,w,d)){want=true;break;}}
    if((got!==null)!==want||got!==null&&(count(got)>s||badTree(rows,n,w,got)))throw Error("separator");
    cases++;yes+=Number(want);
  }
  return {cases,brute,yes,discrepancies:0};
}
console.log(JSON.stringify(run(),null,2));
