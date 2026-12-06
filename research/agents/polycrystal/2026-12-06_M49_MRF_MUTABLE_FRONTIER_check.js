function checkMutableFrontier(){
  "use strict";
  let seed=90210;const rng=m=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%m;};
  const mul=(a,b,q)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&q)a^=q===4?7:19;}return c;};
  const step=(s,x,mode)=>s===2||mode===3&&s===1&&x===1?[2,x]:[s^x^((mode>>1)&1),mode&1?x^s:s&x];
  function direct(n,seq,modes,word){let s=0;for(let t=0;t<seq.length;t++){let j=seq[t];let [ns,y]=step(s,(word>>j)&1,modes[t]);s=ns;word=(word&~(1<<j))|(y<<j);}return s===2?(1<<(n+1))-1:word|(s<<n);}
  function evalDP(n,seq,modes,z,q,target){
    const first=Array(n).fill(-1),last=Array(n).fill(-1);for(let t=0;t<seq.length;t++){let j=seq[t];if(first[j]<0)first[j]=t;last[j]=t;}
    let a=new Map([[0,1]]);const M=1<<n;
    for(let t=0;t<seq.length;t++){
      const j=seq[t],next=new Map();
      for(const [key,weight] of a){
        let s=key%3,mem=Math.floor(key/3)%M,v=Math.floor(key/(3*M));
        for(const x of first[j]===t?[0,1]:[(mem>>j)&1]){
          let w=first[j]===t?mul(weight,x?z[j]:1^z[j],q):weight;
          let [ns,y]=step(s,x,modes[t]),nv=v, nm=mem;
          if(last[j]===t){nm&=~(1<<j);if(target===j)nv=y;}else nm=(mem&~(1<<j))|(y<<j);
          let nk=ns+3*nm+3*M*nv;next.set(nk,(next.get(nk)||0)^w);
        }
      }
      a=next;
      let live=0;for(let i=0;i<n;i++)if(first[i]<=t&&last[i]>t)live++;
      if(a.size>6*(1<<live))throw Error("frontier count");
    }
    let out=0;for(const [key,w] of a){let s=key%3,v=Math.floor(key/(3*M));if(s===2|| (target===n?s:v))out^=w;}
    return out;
  }
  const C={cases:0,coordinates:0,booleanChecks:0};
  for(const q of [4,16])for(let n=1;n<=7;n++)for(let trial=0;trial<100;trial++){
    const seq=Array.from({length:n},(_,i)=>i);for(let j=0;j<n+2;j++)seq.push(rng(n));for(let i=seq.length-1;i>0;i--){let k=rng(i+1);[seq[i],seq[k]]=[seq[k],seq[i]];}
    const modes=seq.map(()=>rng(4)),z=Array.from({length:n},()=>rng(q)),b=rng(1<<n);
    for(let target=0;target<=n;target++){
      let sum=0;for(let x=0;x<1<<n;x++)if((direct(n,seq,modes,x)>>target)&1){let wt=1;for(let i=0;i<n;i++)wt=mul(wt,(x>>i)&1?z[i]:1^z[i],q);sum^=wt;}
      if(evalDP(n,seq,modes,z,q,target)!==sum)throw Error("canonical mismatch");
      const zb=Array.from({length:n},(_,i)=>(b>>i)&1);
      if(evalDP(n,seq,modes,zb,q,target)!==((direct(n,seq,modes,b)>>target)&1))throw Error("Boolean mismatch");
      C.coordinates++;C.booleanChecks++;
    }
    C.cases++;
  }
  return C;
}
console.log(JSON.stringify(checkMutableFrontier()));
