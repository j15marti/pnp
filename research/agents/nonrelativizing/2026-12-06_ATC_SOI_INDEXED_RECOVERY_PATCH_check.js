// RLB-ATC-SOI-IRP finite combinatorial controls (not Kolmogorov experiments).
"use strict";
const assert=(b)=>{if(!b)throw Error("assertion");};
function vec(id,len,base){let a=[];for(let i=0;i<len;i++){a.push(id%base);id=Math.floor(id/base);}return a;}
function ranked(f,ds,x){
  let candidates=[];
  for(const d of ds){const z=d[x];if(z>=0&&f[z]===x)candidates.push(z);}
  const covered=new Set(candidates);
  const missing=f.map((y,z)=>[y,z]).filter(([y,z])=>y===x&&!covered.has(z));
  candidates.push(...missing.map(e=>e[1]));
  // Abstract two fixed sorting-network passes: first sort by seed, then dedup/compact.
  candidates.sort((a,b)=>a-b);
  const marked=candidates.map((z,i)=>({z,valid:i===0||z!==candidates[i-1]}));
  marked.sort((a,b)=>Number(b.valid)-Number(a.valid)||a.z-b.z);
  return {out:marked.filter(a=>a.valid).map(a=>a.z),missing:missing.length};
}
function main(){
  let pairs=0, rankChecks=0, profileChecks=0, scalarChecks=0;
  for(let a=0;a<256;a++){
    const f=vec(a,4,4), counts=vec(0,4,4);
    f.forEach(x=>counts[x]++);
    const sorted=counts.slice().sort((a,b)=>b-a);
    for(let b=0;b<256;b++){
      const d=vec(b,4,4);
      // Include duplicate and invalid decoder paths.
      const ds=[d,d,[-1,-1,-1,-1]];
      let E=0,R=0;
      for(let x=0;x<4;x++){
        const truth=f.map((y,z)=>[y,z]).filter(([y])=>y===x).map(e=>e[1]);
        const r=ranked(f,ds,x);
        assert(JSON.stringify(r.out)===JSON.stringify(truth));
        assert(r.missing===truth.length-Number(f[d[x]]===x));
        E+=r.missing;R+=Number(r.missing>0);rankChecks++;
      }
      assert(E<=Math.max(...counts)*R);
      assert(E<=sorted.slice(0,R).reduce((a,b)=>a+b,0));
      profileChecks+=2;pairs++;
    }
  }
  for(let mask=0;mask<256;mask++){
    const f=vec(mask,8,2);let lo=0,hi=8;
    while(lo<hi){const mid=Math.floor((lo+hi+1)/2);const valid=ranked(f,[],1).out[mid-1]!==undefined;if(valid)lo=mid;else hi=mid-1;}
    assert(lo===f.reduce((a,b)=>a+b,0));scalarChecks++;
  }
  return {pairs,rankChecks,profileChecks,scalarChecks};
}
if(typeof module!=="undefined"&&require.main===module) console.log(JSON.stringify(main()));
