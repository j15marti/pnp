function checkSchedulePartition(){
  "use strict";
  let s=41827;const rng=m=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return(s>>>8)%m;};
  const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&16)a^=19;}return c;};
  const pop=x=>{let n=0;while(x){n+=x&1;x>>=1;}return n;};
  let partitions=0,weights=0,controls=0;
  for(let n=1;n<=9;n++)for(let k=0;k<=n;k++)for(let j=0;j<25;j++){
    const z=Array.from({length:n},()=>rng(16)),mask=(1<<k)-1;
    const bins=new Array(1<<k).fill(0);let direct=0;
    for(let x=0;x<1<<n;x++){
      let wt=1;for(let i=0;i<n;i++)wt=mul(wt,(x>>i)&1?z[i]:1^z[i]);
      if(pop(x)%3===1){bins[x&mask]^=wt;direct^=wt;}
      weights++;
    }
    if(bins.reduce((a,b)=>a^b,0)!==direct)throw Error("partition");
    // Evaluate each class independently using prefix masks and a three-state weighted automaton.
    for(let t=0;t<1<<k;t++){
      let v=[1,0,0];
      for(let i=0;i<n;i++){
        const next=[0,0,0];
        for(let r=0;r<3;r++)for(const b of i<k?[(t>>i)&1]:[0,1])
          next[(r+b)%3]^=mul(v[r],b?z[i]:1^z[i]);
        v=next;
      }
      if(v[1]!==bins[t])throw Error("independent class");
      controls++;
    }
    partitions++;
  }
  return {partitions,weights,controls};
}
console.log(JSON.stringify(checkSchedulePartition()));
