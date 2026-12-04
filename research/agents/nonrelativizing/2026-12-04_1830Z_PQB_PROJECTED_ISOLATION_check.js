// Finite semantic tests, not SAT performance.
let sets=0,trials=0,pairs=0,min=1,discrepancies=0;
for(let w=1;w<=3;w++){
 const K=2**w,S=2**(3*w+1),hashes=[];
 for(let seed=0;seed<S;seed++){
  const a=seed&((1<<(2*w))-1),b=seed>>(2*w),h=[];
  for(let v=0;v<K;v++){
   let t=b;for(let i=0;i<=w;i++){let bit=0;for(let j=0;j<w;j++)bit^=((v>>j)&1)&((a>>(i-j+w-1))&1);t^=bit<<i;}h.push(t);
  }hashes.push(h);
 }
 for(let u=0;u<K;u++)for(let v=u+1;v<K;v++){
  const count=new Map();for(const h of hashes){const key=h[u]+(1<<(w+1))*h[v];count.set(key,(count.get(key)||0)+1);}
  if(count.size!==2**(2*(w+1))||new Set(count.values()).size!==1)throw Error("pair");pairs++;
 }
 for(let mask=1;mask<1<<K;mask++){
  const P=Array.from({length:K},(_,i)=>i).filter(i=>mask>>i&1);let success=0;
  for(const h of hashes){let bucket=P;for(let m=1;m<=w+1;m++){const q=P.filter(v=>(h[v]&((1<<m)-1))===0);if(!q.length)break;bucket=q;}
   let out=0,isolated=true;for(let j=0;j<w;j++){let z=bucket.some(v=>!(v>>j&1)),o=bucket.some(v=>v>>j&1);if(z===o)isolated=false;if(o)out|=1<<j;}
   if(isolated!==(bucket.length===1))throw Error("isolation");if(isolated){if(out!==bucket[0])throw Error("output");success++;}trials++;
  }
  if(success/S<3/16)throw Error("probability");min=Math.min(min,success/S);sets++;
 }
}
console.log(JSON.stringify({sets,trials,pairs,min,discrepancies}));
