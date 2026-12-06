"use strict";
const result=(function checkTAR2(){
 const stats={minimalSupport:0,pairedTables:0,degree3TensorSamples:0,compressedDegree3:0};
 const wt=x=>{let n=0;while(x){x&=x-1n;n++}return n};
 const bit=(x,j)=>Number((x>>BigInt(j))&1n);
 const dot=(a,b)=>wt(a&b)%2;
 const assert=(x,m)=>{if(!x)throw Error(m)};
 // Triangle graph edge order 01,02,12, marker coordinates 3 and 4.
 const K=5,j=3,e=31n, w=25n; // uncut edge 01, both markers
 const basis=[3n,5n,w], eRows=[3n,5n,w]; // 3 XOR 5 XOR 25 =31
 const D=[0n];for(const b of basis)D.push(...D.slice().map(x=>x^b));
 const tensor=(a,b,n)=>{let o=0n;for(let j=0;j<K;j++)if(bit(b,j))o^=a<<BigInt(j*n);return o};
 const Tbasis=basis.flatMap(a=>basis.map(b=>tensor(a,b,K)));
 const T=[0n];for(const b of Tbasis)T.push(...T.slice().map(x=>x^b));
 for(const v of T){if(!bit(v,j*K+j))continue;if(wt(v)!==9)continue;const sub=T.filter(x=>(x&v)===x);assert(sub.length===2&&sub.includes(v),"minimum support dual uniqueness");stats.minimalSupport++}
 for(let n=1;n<=3;n++){
  const N=K**(n+1);let W=1n;for(let k=0;k<n+1;k++)W=tensor(W,w,K**k);
  const index=(arr)=>arr.reduceRight((a,b)=>a*K+b,0);
  for(let F=0;F<(1<<(1<<n));F++){let C=0n;
   for(let x=0;x<(1<<n);x++)if((F>>x)&1){const tail=Array.from({length:n},(_,a)=>(x>>a)&1?3:0);for(const z of [0,1])C|=1n<<BigInt(index([z,...tail]));}
   const Y0=1n<<BigInt(index(Array(n+1).fill(j)));
   assert(wt(C)%2===0,"candidate even");assert(dot(W,C)===wt(BigInt(F))%2,"pairing equals parity");
   assert(dot(W,C^Y0)===(1^(wt(BigInt(F))%2)),"projection parity");assert(wt(W)===3**(n+1)&&W<(1n<<BigInt(N)),"support");
   stats.pairedTables++;
  }
 }
 let seed=137;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const B3=Tbasis.flatMap(a=>basis.map(b=>tensor(a,b,K*K)));
 for(let t=0;t<2000;t++){
  let W=0n;for(const b of B3)if(rnd(7)<3)W^=b;
  if(!bit(W,j*(1+K+K*K)))continue;
  assert(wt(W)>=27,"degree3 logical weight");let min=Infinity;
  for(let axis=0;axis<3;axis++)for(let a=0;a<K;a++)for(let b=0;b<K;b++){
   let f=0n;const coords=axis===0?[0,a,b]:axis===1?[a,0,b]:[a,b,0];for(let h=0;h<K;h++){coords[axis]=h;if(bit(W,coords[0]+K*coords[1]+K*K*coords[2]))f|=1n<<BigInt(h)}
   if(bit(f,j))min=Math.min(min,wt(f));
  }
  assert(min**3<=wt(W),"degree3 fiber");stats.degree3TensorSamples++;
 }
 for(let t=0;t<1000;t++){
  let terms=Array.from({length:3},()=>[BigInt(rnd(32)),BigInt(rnd(32)),BigInt(rnd(32))]);
  const parity=terms.reduce((a,v)=>a^(dot(v[0],e)&dot(v[1],e)&dot(v[2],e)),0);if(parity)continue;
  terms.push([8n,8n,8n]);
  const val=(x)=>terms.reduce((a,v)=>a^(dot(v[0],x[0])&dot(v[1],x[1])&dot(v[2],x[2])),0);
  let a=[e,e,e];for(let i=0;i<3;i++){a[i]=eRows.find(x=>{const q=a.slice();q[i]=x;return val(q)===1});assert(a[i]!==undefined,"contraction")}
  assert(val(a)===1&&a.reduce((p,x)=>p*wt(x),1)<=27,"product witness");stats.compressedDegree3++;
 }
 return stats;
})();
console.log(JSON.stringify(result,null,2));
