function checkAFECMemo() {
  let seed=0x45a2f109;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  let children=0,requests=0,misses=0,lookupChecks=0,cmChecks=0,strictSavings=0,profiles=0,comparisonChecks=0;
  for(let trial=0;trial<10000;trial++){
    const m=1+rnd(12),F=1+rnd(16),count=1+rnd(8);
    for(let i=0;i<count;i++){
      const len=1+rnd(40),steps=1+rnd(100),query=Array.from({length:len},()=>rnd(2));
      const decoder=Array.from({length:len},()=>1+rnd(15)),scratch=Array.from({length:len},()=>rnd(12));
      const cache=new Map();let childCM=0,actualCM=0,baseTime=0,decTime=0,peak=0,maxScratch=0,uncachedTime=0;
      for(let j=0;j<steps;j++){
        const s=1+rnd(m),addr=rnd(len);
        childCM+=s;peak=Math.max(peak,s);baseTime++;requests++;
        actualCM+=F+s+cache.size; // one child/lookup step
        uncachedTime+=decoder[addr];
        if(!cache.has(addr)){
          decTime+=decoder[addr];maxScratch=Math.max(maxScratch,scratch[addr]);
          actualCM+=decoder[addr]*(F+s+cache.size+1+scratch[addr]);
          cache.set(addr,query[addr]);misses++;
        }
        if(cache.get(addr)!==query[addr])throw Error("semantic mismatch");
        lookupChecks++;
      }
      const K=cache.size,cap=childCM+(F+K)*baseTime+decTime*(F+K+peak+maxScratch);
      if(actualCM>cap || decTime>uncachedTime || K>len)throw Error("ledger violation");
      if(decTime<uncachedTime)strictSavings++;
      cmChecks++;children++;
    }
  }
  // Exact rational arithmetic: all exponents in thousandths, delta=1/2.
  // FLMV boundary at d=1/2: c^3+c^2-c-2<0.
  const excluded=c=>{const C=BigInt(c),D=1000n;return C*C*C+C*C*D-C*D*D-2n*D*D*D<0n};
  for(let g=0;g<=150;g++)for(let h=0;h<=g;h++){
    const cached=Math.max(1200,1100+g),uncached=1200+g+h;
    if(cached>uncached)throw Error("cached envelope comparison");
    if(excluded(uncached)&&!excluded(cached))throw Error("strict region comparison");
    profiles++;if(excluded(cached)&&!excluded(uncached))comparisonChecks++;
  }
  // A finite-iteration exact rational control: p=5, g=.08, local caps 1.1.
  let t=5000n,den=1000n;
  for(let j=0;j<12;j++){
    const newDen=2n*den, floor=118n*newDen/100n; // den divisible by 100
    const rec=6n*newDen/10n+t;
    t=rec>floor?rec:floor;den=newDen;
  }
  if(!(t*1000n<1205n*den))throw Error("finite contraction control");
  return {children,requests,misses,lookupChecks,cmChecks,strictSavings,profiles,comparisonChecks,finiteT:Number(t)/Number(den)};
}
console.log(JSON.stringify(checkAFECMemo()));
