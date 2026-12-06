"use strict";
// M49-LACR exact affine-dimension controls. For n<=3 exhaust all two-AND normalized templates, with arbitrary source-only operand constants; n=4 three-AND cases seeded. Output z-affine shift doesn't change affine dimension.
function rankChecker(){
  const pc=x=>{let p=0;while(x){x&=x-1;p^=1}return p};
  const rank=(xs,n)=>{const b=Array(n).fill(0);let r=0;for(let x of xs){for(let i=n-1;i>=0;i--)if((x>>i)&1){if(b[i])x^=b[i];else{b[i]=x;r++;break}}}return r};
  const arank=(xs,n)=>xs.length?rank(xs.map(x=>x^xs[0]),n):0;
  const stats={oneGateTemplates:0,twoGateTemplates:0,threeGateTemplates:0,sourceAssignments:0,nonemptySlopeSets:0,tightAffineDimensionCases:0,basisCacheCases:0,challengeLookupChecks:0,maxObservedDimension:[0,0,0,0]};
  let seed=0x8963b7af;const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
  const assert=(x,m)=>{if(!x)throw Error(m)};
  function test(n,g,operands,outmask){
    const N=1<<n,ALL=(1<<N)-1;
    const linear=Array.from({length:N},(_,l)=>{let t=0;for(let z=0;z<N;z++)t|=pc(l&z)<<z;return t});
    const slopes=new Map();for(let l=0;l<N;l++){slopes.set(linear[l],l);slopes.set(linear[l]^ALL,l)}
    const found=new Set();
    for(let bits=0;bits<(1<<(2*g));bits++){
      const gates=[];const operand=(l,prev,k,c)=>{let v=linear[l];for(let j=0;j<k;j++)if((prev>>j)&1)v^=gates[j];return v^(((bits>>c)&1)?ALL:0)};
      for(let i=0;i<g;i++){let [l,m,a,b]=operands[i];gates.push(operand(l,a,i,2*i)&operand(m,b,i,2*i+1))}
      let out=0;for(let i=0;i<g;i++)if((outmask>>i)&1)out^=gates[i];
      if(slopes.has(out))found.add(slopes.get(out));stats.sourceAssignments++;
    }
    const d=arank([...found],n);assert(d<=g,"affine dimension exceeded gate budget");if(found.size)stats.nonemptySlopeSets++;if(d===g)stats.tightAffineDimensionCases++;stats.maxObservedDimension[g]=Math.max(stats.maxObservedDimension[g],d);
  }
  for(let n=1;n<=4;n++){const N=1<<n;for(let a=0;a<N;a++)for(let b=0;b<N;b++)for(let o=0;o<2;o++){test(n,1,[[a,b,0,0]],o);stats.oneGateTemplates++}}
  for(let n=1;n<=3;n++){const N=1<<n;for(let a=0;a<N;a++)for(let b=0;b<N;b++)for(let c=0;c<N;c++)for(let d=0;d<N;d++)for(let p=0;p<2;p++)for(let q=0;q<2;q++)for(let o=0;o<4;o++){test(n,2,[[a,b,0,0],[c,d,p,q]],o);stats.twoGateTemplates++}}
  for(let i=0;i<12000;i++){const n=4,g=3,N=1<<n;const ops=Array.from({length:g},(_,j)=>[random()%N,random()%N,random()%(1<<j),random()%(1<<j)]);test(n,g,ops,random()%(1<<g));stats.threeGateTemplates++}
  for(let n=1;n<=14;n++)for(let s=0;s<=5;s++){const M=n+1,K=Math.min(M,1<<s),C=Array.from({length:K},()=>[]);for(let i=0;i<M;i++)C[i%K].push(i===0?0:1<<(i-1));const r=Math.max(...C.map(c=>arank(c,n)));assert(r===Math.ceil(M/K)-1,"basis cache equality");stats.basisCacheCases++}
  for(let n=2;n<=8;n++){for(let i=0;i<n;i++)for(let z=0;z<(1<<n);z++){assert(((z>>i)&1)===pc(z&(1<<i)),"challenge lookup");stats.challengeLookupChecks++}}
  return stats;
}
console.log(JSON.stringify(rankChecker(),null,2));
