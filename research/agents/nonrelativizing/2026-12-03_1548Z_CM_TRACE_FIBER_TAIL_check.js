'use strict';
function run(){
  let seed=15482026;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const counts={programs:0,inputs:0,fiberChecks:0,entropyChecks:0,scheduleChecks:0};
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  const log=Math.log2;
  for(let trial=0;trial<180;trial++){
    const n=3+rnd(4),D=2+rnd(3),Q=4+rnd(8),W=2+rnd(7);
    const layers=Array.from({length:Q},()=>Array.from({length:W},()=>({addr:rnd(n),next:Array.from({length:D},()=>rnd(W+2)-2)})));
    const runInput=(x,limit,gates=null)=>{
      let z=0;const states=[],lengths=[];let cost=0,probes=0;
      for(let j=0;j<=limit;j++){
        if(gates&&gates.has(j)&&gates.get(j)!==z)z=-2;
        states.push(z);
        const s=z<0?2:1+(z+1).toString(2).slice(1).length;
        lengths.push(s);
        if(j===limit)break;
        if(z>=0){cost+=s-1;probes++;const a=layers[j][z];z=a.next[x[a.addr]];}
      }
      return {states,lengths,cost,probes,accept:z===-1};
    };
    const limit=2+rnd(Q-1),all=[];
    for(let i=0;i<D**n;i++){
      let v=i;const x=Array.from({length:n},()=>{const a=v%D;v=Math.floor(v/D);return a;});
      all.push({x,...runInput(x,limit)});counts.inputs++;
    }
    const acc=all.filter(a=>a.accept);counts.programs++;
    if(!acc.length)continue;
    const cap=acc[rnd(acc.length)].cost,E=acc.filter(a=>a.cost<=cap);
    const h=1+rnd(Math.max(1,Math.floor(limit/2))),cuts=[];
    for(let start=1;start+h-1<limit;start+=h){
      let best=start;
      const total=j=>E.reduce((s,a)=>s+a.lengths[j],0);
      for(let j=start+1;j<start+h;j++)if(total(j)<total(best))best=j;
      cuts.push(best);
    }
    const key=a=>JSON.stringify(cuts.map(j=>a.states[j]));
    const fibers=new Map(),events=new Map();
    for(const a of acc){const k=key(a);fibers.set(k,(fibers.get(k)||0)+1);}
    for(const a of E){const k=key(a);events.set(k,(events.get(k)||0)+1);}
    for(const k of fibers.keys()){
      const gate=new Map(cuts.map((j,i)=>[j,JSON.parse(k)[i]]));
      for(const a of all){assert(runInput(a.x,limit,gate).accept===(a.accept&&key(a)===k),"fiber gating");counts.fiberChecks++;}
    }
    const p=E.length/all.length,maxMass=Math.max(...fibers.values())/all.length;
    const H=-[...events.values()].reduce((s,v)=>s+(v/E.length)*log(v/E.length),0);
    const mean=E.reduce((s,a)=>s+cuts.reduce((t,j)=>t+a.lengths[j],0),0)/E.length;
    assert(H+1e-9>=log(p/maxMass),"trace min entropy");
    assert(H<=2*mean+cuts.length+1e-9,"prefix entropy");
    assert(mean<=(cap+2*limit)/h+1e-9,"sample cost");
    assert(log(p)<=log(maxMass)+2*(cap+2*limit)/h+cuts.length+1e-9,"tail");
    counts.entropyChecks+=4;
  }
  for(let k=4;k<=12;k++)for(let e=16;e<=40;e++){
    const n=2**e,L=k*n,h=Math.floor(n/(4*k*2**(k+6)));
    if(!h)continue;
    const J=Math.floor((L-1)/h);
    if(J+1>n)continue;
    assert(J+1>=k*k*2**(k+6),"minimum cuts");
    assert(2*h<=n/(k*2**(k+6)),"maximum gap");
    assert(J*h<=L-1&&(J+1)*h>L-1,"last gap");
    counts.scheduleChecks+=3;
  }
  return counts;
}
console.log(JSON.stringify(run(),null,2));
