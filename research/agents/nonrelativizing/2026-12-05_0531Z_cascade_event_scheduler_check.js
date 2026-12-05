"use strict";
function check(){
  let cases=0,events=0,schedules=0,queries=0,assertions=0,caps=0;
  function ok(b){assertions++;if(!b)throw Error("failed assertion "+assertions)}
  let seed=20261204; function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  function trial(d,H,dep,fn,start,cap){
    cases++;
    const rev=Array.from({length:d},(_,i)=>[i]);
    for(let j=0;j<d;j++)for(let k of dep[j])if(!rev[k].includes(j))rev[k].push(j);
    const bit=(x,j)=>(x>>>j)&1;
    function step(i,x){let y=0;for(let j=0;j<d;j++)y|=fn(j,i,x)<<j;return y}
    let direct=start,trace=[];
    for(let i=0;i<H;i++){let y=step(i,direct);if(y!==direct)trace.push([i,y,y^direct]);direct=y}
    let t=0,x=start,got=[],calls=Array(d).fill(0),expected=Array(d).fill(1);
    function schedule(j,t,x){
      schedules++;calls[j]++;
      // Oracle emulation by enumeration, not a physical SAT performance test.
      function exists(lo,hi){queries++;for(let i=lo;i<hi;i++)if(fn(j,i,x)!==bit(x,j))return true;return false}
      if(!exists(t,H))return H;
      let lo=t,hi=H-1;
      while(lo<hi){let mid=Math.floor((lo+hi)/2);if(exists(lo,mid+1))hi=mid;else lo=mid+1}
      return lo
    }
    let next=Array.from({length:d},(_,j)=>schedule(j,t,x));
    for(;;){
      for(let j=0;j<d;j++){let exact=H;for(let i=t;i<H;i++)if(fn(j,i,x)!==bit(x,j)){exact=i;break}ok(next[j]===exact)}
      let i=Math.min(...next);if(i===H)break;
      let flip=0;for(let j=0;j<d;j++)if(next[j]===i)flip|=1<<j;
      let y=x^flip;ok(y===step(i,x));got.push([i,y,flip]);events++;
      t=i+1;x=y;if(t===H)break;
      let affected=new Set();for(let k=0;k<d;k++)if(bit(flip,k))for(let j of rev[k])affected.add(j);
      for(let j of affected){expected[j]++;next[j]=schedule(j,t,x)}
    }
    ok(x===direct);ok(JSON.stringify(got)===JSON.stringify(trace));ok(JSON.stringify(calls)===JSON.stringify(expected));
    // Capped controller can reject on discovering (K+1)th event without predicting the rest.
    if(cap!==undefined){let stopped=got.slice(0,cap+1);ok((stopped.length>cap)===(trace.length>cap));caps++}
  }
  // All 2-step maps on four states (4^8 maps); all 4 starts.
  for(let code=0;code<65536;code++){
    const word=Array.from({length:8},(_,k)=>(code>>>(2*k))&3);
    for(let s=0;s<4;s++)trial(2,2,[[0,1],[0,1]],(j,i,x)=>(word[4*i+x]>>>j)&1,s,code%3);
  }
  // Local tables for sparse/dense/cyclic dependencies, independent clock values.
  for(let k=0;k<1800;k++){
    let d=1+rand(6),H=rand(33),dep=Array.from({length:d},()=>Array.from({length:d},(_,i)=>i).filter(()=>rand(4)===0));
    let tables=dep.map(a=>Array.from({length:H*(1<<a.length)},()=>rand(2)));
    trial(d,H,dep,(j,i,x)=>{let z=0;for(let l=0;l<dep[j].length;l++)z|=((x>>>dep[j][l])&1)<<l;return tables[j][i*(1<<dep[j].length)+z]},rand(1<<d),rand(H+1))
  }
  // A quiet actual trace, exponentially dense counterfactual trace as H grows.
  for(let H of [1,2,4,8,16,32,64,128,256]){
    const fn=(j,i,x)=>j===0?x&1:(x&1)?(i+1)&1:(x>>>1)&1;
    trial(2,H,[[0],[0,1]],fn,0,0);trial(2,H,[[0],[0,1]],fn,1,0)
  }
  return {cases,events,schedules,queries,caps,assertions};
}
console.log(JSON.stringify(check()));
