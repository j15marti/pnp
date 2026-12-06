function check(){
 let seed=12345;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
 const parity=x=>{let b=0;while(x){b^=1;x&=x-1}return b};
 const span=arr=>{let s=new Set([0]);for(const a of arr)for(const b of [...s])s.add(a^b);return s};
 const rank=arr=>Math.log2(span(arr).size);
 const log=Math.log2,h2=e=>e===0||e===1?0:-e*log(e)-(1-e)*log(1-e);
 let counts={trees:0,leafFourier:0,profile:0,expected:0,exactThreshold:0,shellExamples:0};
 for(let trial=0;trial<500;trial++){
  const m=2+Math.floor(rand()*3),N=1<<m;
  const F=[...Array(m)].map((_,i)=>1<<i);
  for(let a=1;a<N;a++)if(!F.includes(a)&&rand()<0.4)F.push(a);
  const W=[];for(let a=1;a<N;a++)if(rand()<0.27&&!span(W).has(a))W.push(a);if(!W.length)W.push(1);
  const k=W.length,M=1<<k,ws=[...span(W)];
  const target=x=>W.reduce((v,w,j)=>v|(parity(x&w)<<j),0);
  const dist=Array(N).fill(Infinity);dist[0]=0;
  for(let i=0;i<N;i++)for(let a=0;a<N;a++)for(const f of F)dist[a^f]=Math.min(dist[a^f],dist[a]+1);
  let leaves=[],nodes=[];
  const exact=trial%2===0;
  function visit(xs,z,depth){
   const ts=xs.map(target);const hist=Array(M).fill(0);for(const t of ts)hist[t]++;
   if(new Set(ts).size===1||(!exact&&(depth>=2||rand()<.2))){leaves.push({xs,z,errors:xs.length-Math.max(...hist)});return}
   let coeff=F.map(()=>Math.floor(rand()*5)-2);
   if(depth>=2){coeff=F.map(()=>0);let i=F.findIndex(f=>new Set(xs.map(x=>parity(x&f))).size>1);coeff[i]=1}
   let groups=new Map();for(const x of xs){let q=F.reduce((v,f,i)=>v+coeff[i]*parity(x&f),0);if(!groups.has(q))groups.set(q,[]);groups.get(q).push(x)}
   if(groups.size===1){let i=F.findIndex(f=>new Set(xs.map(x=>parity(x&f))).size>1);groups=new Map([[0,xs.filter(x=>!parity(x&F[i]))],[1,xs.filter(x=>parity(x&F[i]))]])}
   const h=groups.size-1;nodes.push({xs,z,h});for(const ys of groups.values())visit(ys,z+h,depth+1)
  }
  visit([...Array(N)].map((_,i)=>i),0,0);counts.trees++;
  for(const l of leaves)for(const w of ws)if(dist[w]>l.z){if(l.xs.reduce((s,x)=>s+(parity(x&w)?-1:1),0)!==0)throw Error("Fourier");counts.leafFourier++}
  const E=leaves.reduce((s,l)=>s+l.z*l.xs.length/N,0),err=leaves.reduce((s,l)=>s+l.errors/N,0),D=Math.max(...leaves.map(l=>l.z)),fano=h2(err)+err*log(M-1);
  if(E+1e-8<k-fano)throw Error("entropy");
  for(let d=1;d<=Math.max(...ws.map(w=>dist[w]));d++){
   const r=rank(ws.filter(w=>dist[w]<d));if(r===k)continue;
   const P=nodes.filter(v=>v.z<d&&v.z+v.h>=d).reduce((s,v)=>s+v.xs.length/N,0);
   if(P>1+1e-9||P+1e-9<1-err/(1-2**(-(k-r))))throw Error("crossing");
   if(E+1e-8<k-r-fano+P*(d-log(d+1)))throw Error("expected profile");counts.expected++;
   if(exact){if(D<k-r+d-Math.floor(log(d+1)))throw Error("hard profile");counts.profile++}
  }
  if(exact&&D===k){if(rank(F.filter(f=>ws.includes(f)))!==k)throw Error("tight equality");counts.exactThreshold++}
 }
 for(let k=2;k<=8;k++){
  const F=Array.from({length:1<<k},(_,w)=>(1<<k)|w),W=Array.from({length:k},(_,i)=>1<<i);
  const ws=span(W);if(rank(F.filter(f=>ws.has(f)))!==0||rank(F)!==k+1)throw Error("shell");
  for(const w of ws)if(w&&(!F.includes((1<<k)^w)||F.includes(w)))throw Error("distance");
  for(let x=0;x<(1<<(k+1));x++){const a=parity(x&(1<<k));for(let i=0;i<k;i++){if((a^parity(x&((1<<k)|(1<<i))))!==parity(x&(1<<i)))throw Error("decoder");counts.shellExamples++}}
 }
 return counts
}
console.log(JSON.stringify(check()));
