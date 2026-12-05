function check(){
 let seed=20261205;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
 const pop=x=>{let z=0;for(;x;x&=x-1)z++;return z;}, parity=x=>pop(x)&1;
 const choose=(n,k)=>{let v=1;for(let j=1;j<=k;j++)v=v*(n-j+1)/j;return Math.round(v);};
 const stats={biasChecks:0,hornerChecks:0,weightedAdaptiveComparisons:0,nontrivialBounds:0,listMassChecks:0,historyChecks:0};
 function ok(b,m){if(!b)throw Error(m);}
 for(const [k,mod] of [[2,7],[3,11],[4,19],[5,37]]){
  const F=1<<k;
  function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&F)a^=mod;}return c;}
  function trace(a){let z=0;for(let j=0;j<k;j++){z^=a;a=mul(a,a);}ok(z<=1,"trace");return z;}
  for(let n=2;n<=Math.min(5,F);n++){
   let N=1<<n, hist=Array(N).fill(0);
   for(let a=0;a<F;a++)for(let z=0;z<F;z++){
    let mask=0,p=1;for(let j=0;j<n;j++){mask|=trace(mul(a,p))<<j;p=mul(p,z);}hist[mask]++;
    for(let x=0;x<N;x++){let h=0;for(let j=n-1;j>=0;j--)h=mul(h,z)^((x>>j)&1);ok(trace(mul(a,h))===parity(x&mask),"Horner");stats.hornerChecks++;}
   }
   const Z=F*F;let biasNum=0;
   for(let v=1;v<N;v++){let a=hist.reduce((acc,w,i)=>acc+w*(parity(v&i)?-1:1),0);biasNum=Math.max(biasNum,Math.abs(a));ok(Math.abs(a)<=F*(n-1),"root bound");stats.biasChecks++;}
   for(let rep=0;rep<30;rep++){
    let w=Array.from({length:N},()=>rnd(8)+1), W=w.reduce((a,b)=>a+b,0), labels=1<<rnd(Math.min(n,3)+1), label=Array.from({length:N},()=>rnd(labels));
    let fibers=Array.from({length:labels},()=>[]);for(let i=0;i<N;i++)fibers[label[i]].push(i);
    for(let t=0;t<=Math.min(n,2);t++){
     let D=0;for(let j=0;j<=t;j++)D+=choose(n,j);
     let top=[...w].sort((a,b)=>b-a).slice(0,labels*D).reduce((a,b)=>a+b,0);
     let local=fibers.reduce((acc,A)=>acc+A.map(i=>w[i]).sort((a,b)=>b-a).slice(0,D).reduce((a,b)=>a+b,0),0);
     ok(local<=top,"list union");stats.listMassChecks++;
     let C=0;
     for(let u=0;u<N;u++)if(hist[u]){
      let memo=new Map();
      function best(A,d){let key=d+":"+A.join(",");if(memo.has(key))return memo.get(key);let v=Math.abs(A.reduce((a,x)=>a+w[x]*(parity(u&x)?-1:1),0));if(d>0&&A.length>1)for(let j=0;j<n;j++){let a=A.filter(x=>!(x&(1<<j))),b=A.filter(x=>x&(1<<j));if(a.length&&b.length)v=Math.max(v,best(a,d-1)+best(b,d-1));}memo.set(key,v);return v;}
      C+=hist[u]*fibers.reduce((a,A)=>a+best(A,t),0);
     }
     // C/(ZW) is optimal correlation; exact squared comparison when LHS exceeds local/W.
     let delta=BigInt(C)*BigInt(C)-BigInt(local)*BigInt(Z)*BigInt(Z)*BigInt(W);
     if(delta>0n){let rhs=BigInt(biasNum)*BigInt(Z)*BigInt(W)*BigInt(W);ok(delta*delta<=rhs*rhs*BigInt(D),"bias trace bound");}
     if(local/W+(biasNum/Z)*Math.sqrt(D)<1)stats.nontrivialBounds++;
     stats.weightedAdaptiveComparisons++;
    }
   }
   for(let j=0;j<=n;j++){
    let outputs=Array.from({length:N},()=>rnd(1<<j)), counts=new Map();for(let x=0;x<N;x++)counts.set(outputs[x],(counts.get(outputs[x])||0)+1);
    // Uniform source conditioned on j-bit deterministic history: average list mass <= 2^j L/N.
    for(let L=1;L<=N;L++){let sum=[...counts.values()].reduce((a,m)=>a+Math.min(m,L),0);ok(sum<=Math.min(N,(1<<j)*L),"history list mass");stats.historyChecks++;}
   }
  }
 }
 return stats;
}
console.log(JSON.stringify(check(),null,2));
