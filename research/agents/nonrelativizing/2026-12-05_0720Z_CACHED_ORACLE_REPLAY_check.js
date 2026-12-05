"use strict";
function checks(){
  let seed=20261205; const rnd=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n};
  const choose=(n,k)=>{if(k<0||k>n)return 0n; let c=1n;for(let i=1;i<=k;i++)c=c*BigInt(n-i+1)/BigInt(i);return c};
  const rank=(n,S)=>{let q=0n,prev=-1;for(let i=0;i<S.length;i++){for(let j=prev+1;j<S[i];j++)q+=choose(n-j-1,S.length-i-1);prev=S[i]}return q};
  const unrank=(n,k,q)=>{let S=[],j=0;for(let i=0;i<k;i++){for(;j<n;j++){let c=choose(n-j-1,k-i-1);if(q<c){S.push(j++);break}q-=c}}if(S.length!==k||q!==0n)throw Error("bad rank");return S};
  const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error("mismatch")};
  let subsets=0, runs=0, calls=0, repeats=0, corrected=0, outputs=0, adaptiveChanges=0;
  for(let n=0;n<=12;n++)for(let mask=0;mask<2**n;mask++){let S=Array.from({length:n},(_,j)=>j).filter(j=>(mask>>j)&1);eq(unrank(n,S.length,rank(n,S)),S);subsets++}
  function simulate(cfg, oracle, exceptions){
    let cache=new Map(), miss=0, state=cfg.init, vals=[], err=[], trace=[], rep=0;
    for(let i=0;i<cfg.M;i++){
      for(let j=0;j<cfg.steps;j++){
        let raw=(Math.imul(state+1,cfg.a)+Math.imul(i+1,cfg.b)+j*7)>>>0;
        let key=raw%cfg.keys, prediction=((state>>>((i+j)%9))^raw^(raw>>>7))&1;
        let ans;
        if(cache.has(key)){ans=cache.get(key);rep++}else{
          ans=oracle?oracle[key]:prediction^(exceptions.has(miss)?1:0);
          if(ans!==prediction)err.push(miss);
          cache.set(key,ans);miss++;
        }
        trace.push([key,ans]);state=(Math.imul(state^raw^ans,1664525)+1013904223)>>>0;
      }
      vals.push(state%5===0?null:(state>>>8)&1);
    }
    return {miss,err,trace,rep,vals};
  }
  for(let z=0;z<2000;z++){
    let cfg={M:8+rnd(57),steps:1+rnd(7),keys:1+rnd(60),a:1+rnd(99),b:1+rnd(99),init:rnd(10000)};
    let oracle=Array.from({length:cfg.keys},()=>rnd(1000)<500?1:0);
    let a=simulate(cfg,oracle,null), E=unrank(a.miss,a.err.length,rank(a.miss,a.err));
    let b=simulate(cfg,null,new Set(E));
    eq(a,b);
    let naive=simulate(cfg,null,new Set());if(JSON.stringify(naive.trace)!==JSON.stringify(a.trace))adaptiveChanges++;
    let target=a.vals.map(x=>x===null?rnd(2):x^(rnd(10)===0?1:0));
    let accepted=a.vals.map((v,i)=>[v,i]).filter(([v])=>v!==null);
    let flips=accepted.map(([v,i],j)=>v!==target[i]?j:-1).filter(j=>j>=0);
    let flipSet=new Set(unrank(accepted.length,flips.length,rank(accepted.length,flips)));
    let residual=target.filter((_,i)=>a.vals[i]===null);
    let j=0,k=0;
    let rebuilt=b.vals.map(v=>v===null?residual[j++]:v^(flipSet.has(k++)?1:0));
    eq(target,rebuilt);
    runs++;calls+=a.trace.length;repeats+=a.rep;corrected+=a.err.length;outputs+=cfg.M;
  }
  return {subsets,runs,calls,repeats,corrected,outputs,adaptiveChanges,assertionFailures:0};
}
console.log(JSON.stringify(checks(),null,2));
