/* ATC-M49-RSR finite semantic controls; no SAT-collapse simulation. */
function checker(){
 let rng=20261206;const rand=n=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng%n};let checks=0,seedCases=0,mixtures=0,weak=0;
 function assert(ok){checks++;if(!ok)throw Error("assertion "+checks)}
 for(let a=0;a<=64;a++)for(let b=0;b<=64;b++){if(4*a>=b)assert(b<=4*Math.min(a,b));if(4*b>=a)assert(a<=4*Math.min(a,b))}
 for(let trial=0;trial<400;trial++){
  const T=2+rand(5),q=1+rand(3),A=1<<q,J=1+rand(5),slots=[];
  const addr=Array.from({length:T},()=>Array.from({length:q},()=>rand(J)));
  const predicates=Array.from({length:T},()=>Array.from({length:A},()=>rand(7)<4));
  for(let t=0;t<T;t++)for(let j=0;j<A;j++){const bits=new Map();let valid=predicates[t][j];for(let i=0;i<q;i++){const v=(j>>i)&1,k=addr[t][i];if(bits.has(k)&&bits.get(k)!==v)valid=false;bits.set(k,v)}slots.push({t,j,bits,valid})}
  const N=slots.length, D=Array(J).fill(0), edges=[];
  for(let u=0;u<N;u++)if(slots[u].valid){for(let j of slots[u].bits.keys())D[j]++;for(let v=u+1;v<N;v++)if(slots[v].valid){let diff=[];for(let [j,b] of slots[u].bits)if(slots[v].bits.has(j)&&slots[v].bits.get(j)!==b)diff.push(j);if(slots[u].t===slots[v].t||diff.length)edges.push({u,v,diff,same:slots[u].t===slots[v].t})}}
  const seedN=16, misses=Array(N+1).fill(0),em=Array(edges.length).fill(0);let avgLoss=0,avgRange=0,avgAcc=0;
  for(let s=0;s<seedN;s++){
   const missing=Array.from({length:N+1},()=>rand(11)<(trial%11)),counts=Array.from({length:J},()=>[0,0]),C=Array(J).fill(0);
   let invalid=+missing[N],dup=0,keep=new Map();
   for(let u=0;u<N;u++){if(!missing[u])continue;misses[u]++;const sl=slots[u];if(!sl.valid)invalid++;else if(!keep.has(sl.t))keep.set(sl.t,sl)}
   if(missing[N])misses[N]++;
   for(let e=0;e<edges.length;e++){const {u,v,diff,same}=edges[e];if(missing[u]&&missing[v]){em[e]++;if(same)dup++;for(let j of diff)C[j]++}}
   for(let sl of keep.values())for(let [j,b] of sl.bits)counts[j][b]++;
   const proof=counts.map(([a,b])=>4*a>=b&&4*b>=a?(a>=b?1:0):(a>=b?0:1));
   let disagreement=0;for(let j=0;j<J;j++){const [a,b]=counts[j];assert(a*b<=C[j]);assert(counts[j][1-proof[j]]<=4*Math.min(a,b));disagreement+=counts[j][1-proof[j]]}
   let accepted=0;for(let t=0;t<T;t++){let v=0;for(let i=0;i<q;i++)v|=proof[addr[t][i]]<<i;if(predicates[t][v])accepted++}
   const R=missing.filter(v=>!v).length,L=invalid+dup+4*counts.reduce((v,[a,b])=>v+Math.min(a,b),0);
   assert(accepted>=N+1-R-L);assert(accepted>=keep.size-disagreement);
   let weighted=0;for(let j=0;j<J;j++)if(D[j])weighted+=C[j]/D[j];
   assert(L-invalid-dup<=4*Math.sqrt(q*N*weighted)+1e-8);
   avgLoss+=L/seedN;avgRange+=R/seedN;avgAcc+=accepted/seedN;seedCases++;
  }
  let eps=misses[N]/seedN;for(let u=0;u<N;u++)if(!slots[u].valid)eps=Math.max(eps,misses[u]/seedN);for(let n of em)eps=Math.max(eps,n/seedN);
  const bound=eps*(1+N+T*A*(A-1)/2)+2*q*N*Math.sqrt(eps);
  assert(avgLoss<=bound+1e-8);assert(avgAcc>=N+1-avgRange-bound-1e-8);mixtures++;
 }
 for(let T=2;T<=128;T*=2){let conflicts=0;for(let u=0;u<2*T;u++)for(let v=u+1;v<2*T;v++){const a=u>>1,b=v>>1;if(a!==b&&(a>>1)===(b>>1)&&(u&1)===(a&1)&&(v&1)===(b&1))conflicts++}assert(conflicts===T/2);assert(conflicts/((2*T)*(2*T-1)/2)<=1/T);weak++}
 return {checks,seedCases,mixtures,weak};
}
console.log(checker());
