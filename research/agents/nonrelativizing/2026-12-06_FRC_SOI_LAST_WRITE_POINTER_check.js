// FRC-SOI-LWP finite controls, ordinary bit memory, 2 addresses.
// Enumerate every length-four sequence of no-op or single-cell write.
"use strict";
const assert=require("node:assert/strict");
const alphabet=[null,[0,0],[0,1],[1,0],[1,1]];
let histories=0, predecessorChecks=0, rejectedWrong=0, readChecks=0, wrongReadChecks=0, countChecks=0;
function writer(events,s,a){return events[s]!==null&&events[s][0]===a;}
function valid(events,t,a,b){
  if(!Number.isInteger(b)||b < -1||b>=t)return false;
  if(b>=0&&!writer(events,b,a))return false;
  for(let s=b+1;s<t;s++)if(writer(events,s,a))return false;
  return true;
}
function predBinary(events,t,a){
  let lo=0,hi=t;
  while(lo<hi){
    const mid=Math.floor((lo+hi)/2);
    let found=false;
    for(let s=mid;s<t;s++)if(writer(events,s,a)){found=true;break;}
    if(found)lo=mid+1;else hi=mid;
  }
  return lo-1;
}
for(let code=0;code<5**4;code++){
  let q=code,events=[];
  for(let t=0;t<4;t++){events.push(alphabet[q%5]);q=Math.floor(q/5);}
  histories++;
  const mem=[0,1];
  for(let t=0;t<=events.length;t++){
    for(let a=0;a<2;a++){
      const b=predBinary(events,t,a);
      for(let c=-1;c<t;c++){
        assert.equal(valid(events,t,a,c),c===b);predecessorChecks++;
        if(c!==b)rejectedWrong++;
      }
      const read=b<0?[0,1][a]:events[b][1];
      assert.equal(read,mem[a]);readChecks++;
      assert.notEqual(read,1-mem[a]);wrongReadChecks++;
    }
    if(t<events.length&&events[t])mem[events[t][0]]=events[t][1];
  }
}
// A succinct move table may encode arbitrary Boolean acceptance counts.
for(let tt=0;tt<256;tt++){
  let h=0;
  for(let i=0;i<8;i++){
    const bit=(tt>>i)&1;h+=bit;
    let count=0;
    for(let u=0;u<=i;u++)count+=(tt>>u)&1;
    assert.equal(h,count);countChecks++;
  }
}
console.log(JSON.stringify({histories,predecessorChecks,rejectedWrong,readChecks,wrongReadChecks,countChecks}));
