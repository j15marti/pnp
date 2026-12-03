// SAC-1 finite controls: entropy transfer, not asymptotic HAM rectangle testing.
function check(){
 let s=120326, tests=0, strict=0, maxGap=0;
 const rng=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
 const H=counts=>{const total=counts.reduce((a,b)=>a+b,0);return total?counts.reduce((a,b)=>b?a-b/total*Math.log2(b/total):a,0):0;};
 for(let it=0;it<20000;it++){
  const n=4+Math.floor(rng()*29), m=2+Math.floor(rng()*7);
  const weights=Array.from({length:m},()=>1+Math.floor(rng()*8));
  const W=weights.reduce((a,b)=>a+b,0);
  let maxFiber=0, p=0, condH=0, condLog=0;
  for(let j=0;j<m;j++){
   const full=Array(16).fill(0), event=Array(16).fill(0);
   for(let x=0;x<n;x++){
    const label=Math.floor(rng()*16);
    full[label]++;
    if(rng()<(j+1)/(m+1))event[label]++;
   }
   maxFiber=Math.max(maxFiber,...full);
   const pj=event.reduce((a,b)=>a+b,0)/n;
   const w=weights[j]/W*pj;
   p+=w; condH+=w*H(event);
   if(pj)condLog+=w*Math.log2(pj);
  }
  if(!p)continue;
  const R=Math.log2(n/maxFiber), lhs=condH/p, logAvg=condLog/p;
  if(lhs+1e-10<R+logAvg || logAvg+1e-10<Math.log2(p) || lhs+1e-10<R+Math.log2(p))throw Error("entropy failure");
  maxGap=Math.max(maxGap,logAvg-Math.log2(p)); if(logAvg>Math.log2(p)+1e-8)strict++; tests++;
 }
 return {tests,strictSelectionBias:strict,maxGap};
}

console.log(check());
