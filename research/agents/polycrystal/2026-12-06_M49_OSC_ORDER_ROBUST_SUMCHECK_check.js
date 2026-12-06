// M49-OSC finite semantic controls; Node.js, no dependencies.
console.log((function main(){
 let checks=0, cases=0, blockChecks=0, falseFirst=0, numerical=0;
 const mod=(v,p)=>((v%p)+p)%p;
 let seed=92731;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const assert=(b,tag)=>{if(!b)throw Error(tag);checks++};
 const assignments=n=>Array.from({length:2**n},(_,i)=>Array.from({length:n},(_,j)=>(i>>j)&1));
 function f(C,x,p){let a=1;for(const c of C){let v=1;for(const [j,s] of c)v=mod(v*(1-(s?x[j]:1-x[j])),p);a=mod(a*(1-v),p)}return a}
 function q(C,x,p,or){let sum=0,prod=1;for(let i=0;i<x.length;i++){const t=mod(x[i]*(1-x[i])*f(C,x.filter((_,j)=>j!==i),p),p);sum=mod(sum+t,p);prod=mod(prod*(1-t),p)}return or?mod(1-prod,p):sum}
 function partial(C,x,free,p,or){let s=0;for(const b of assignments(free.length)){const y=x.slice();free.forEach((j,k)=>y[j]=b[k]);s=mod(s+q(C,y,p,or),p)}return s}
 for(let n=1;n<=4;n++)for(let trial=0;trial<30;trial++){
  let C=Array.from({length:rand(6)},()=>Array.from({length:1+rand(3)},()=>[rand(n),rand(2)]));const p=19;
  const cnt=assignments(n).reduce((a,x)=>a+f(C,x,p),0);cases++;
  for(const or of [false,true]){
   for(const x of assignments(n+1)){assert(q(C,x,p,or)===0,"zero cube");const A=2,B=1,Cv=1,D=2;const flag=q(C,x,p,or);const valid=flag? (B>A||B>D):(A>B||A>Cv);assert(valid,"numerical");numerical++}
   for(let i=0;i<=n;i++){
    const free=Array.from({length:n+1},(_,j)=>j).filter(j=>j!==i);
    for(let u=0;u<p;u++){
      const x=Array(n+1).fill(0);x[i]=u;const h=partial(C,x,free,p,or);
      assert(h===mod(u*(1-u)*cnt,p),"first polynomial");
      const bad=mod(h+u*(1-u),p);
      assert((bad===h)===(u===0||u===1),"wrong first roots");falseFirst++;
    }
    for(const j of free){
      for(const u of [0,1,2,7,p-1]){
        const x=Array(n+1).fill(0);x[i]=u;let sum=0;
        for(const v of [0,1]){x[j]=v;sum=mod(sum+partial(C,x,free.filter(a=>a!==j),p,or),p)}
        assert(sum===mod(u*(1-u)*cnt,p),"block marginal");blockChecks++;
      }
    }
   }
  }
 }
 return {checks,cases,blockChecks,falseFirst,numerical}
})());
