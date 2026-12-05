'use strict';
// M49-XAF common-core degree cancellation, finite exact checks.
function check3(){
  const stats={starInstances:0,starPointChecks:0,generalCoreInstances:0,generalCorePointChecks:0};let seed=20261205;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>12};
  const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const bit=x=>pop(x)&1;
  const assert=(b,m)=>{if(!b)throw Error(m)};
  const rank=A=>{let P=new Map();for(let a of A){while(a){let t=31-Math.clz32(a);if(P.has(t))a^=P.get(t);else{P.set(t,a);break}}}return P.size};
  const value=(A,x)=>A.every(([a,b])=>bit(a&x)===b)?1:0;
  const consistent=(A,n)=>rank(A.map(([a])=>a))===rank(A.map(([a,b])=>a|(b<<n)));
  function coset(s,a){return Array.from({length:s},(_,i)=>[1<<i,a>>i&1])}
  function merged(s,a,b){if(a===b)return null;let d=a^b,p=31-Math.clz32(d),rows=[];for(let i=0;i<s;i++)if(i!==p){let l=(1<<i)^((d>>i&1)?1<<p:0);rows.push([l,bit(l&a)])}return rows}
  function normalize(n,s,r,items){
    const a0=items[0].a,output=[];
    for(let i=1;i<items.length;i++){const it=items[i],m=merged(s,a0,it.a);if(m){let A=[...m,...it.H];if(consistent(A,n))output.push(A)}}
    const q=n-s,M=1<<q,anf=[];
    for(let x=0;x<M;x++){let v=0;for(const it of items)v^=value(it.H,a0|(x<<s));anf.push(v)}
    for(let i=0;i<q;i++)for(let mask=0;mask<M;mask++)if(mask>>i&1)anf[mask]^=anf[mask^(1<<i)];
    for(let mask=0;mask<M;mask++)if(anf[mask]){
      assert(pop(mask)<r,"cancellation failed");
      const A=coset(s,a0);for(let i=0;i<q;i++)if(mask>>i&1)A.push([1<<(s+i),1]);output.push(A)
    }
    for(const A of output)assert(rank(A.map(([a])=>a))<=s+r-1,"rank not reduced");
    return output
  }
  for(let trial=0;trial<300;trial++){
    let n=3+rnd()%6,s=rnd()%(n-1),q=n-s,K=2+rnd()%7,items=[],sum=0;
    for(let i=0;i<K-1;i++){let l=1+rnd()%((1<<q)-1);sum^=l;items.push({a:rnd()%(1<<s),H:[[(l<<s)|(rnd()%(1<<s)),rnd()&1]]})}
    if(sum===0){items.push({a:rnd()%(1<<s),H:[[(1<<s),rnd()&1]]});sum=1}
    items.push({a:rnd()%(1<<s),H:[[(sum<<s)|(rnd()%(1<<s)),rnd()&1]]});
    const out=normalize(n,s,1,items);assert(out.length<=items.length,"star expanded");
    for(let x=0;x<1<<n;x++){let a=0,b=0;for(const it of items)a^=value([...coset(s,it.a),...it.H],x);for(const A of out)b^=value(A,x);assert(a===b,"star rewrite");stats.starPointChecks++}stats.starInstances++
  }
  for(let trial=0;trial<180;trial++){
    let n=4+rnd()%5,s=rnd()%(n-1),q=n-s,r=2+rnd()%Math.min(3,q-1),K=1+rnd()%4,items=[];
    for(let j=0;j<K;j++){let L=[];while(L.length<r){let v=1+rnd()%((1<<q)-1);if(rank([...L,v])>L.length)L.push(v)}
      for(let z=0;z<2;z++)items.push({a:rnd()%(1<<s),H:L.map(l=>[(l<<s)|(rnd()%(1<<s)),rnd()&1])})
    }
    const out=normalize(n,s,r,items);
    assert(out.length<=items.length-1+Array.from({length:r},(_,i)=>{let a=1;for(let k=1;k<=i;k++)a=a*(q-k+1)/k;return a}).reduce((a,b)=>a+b,0),"general count");
    for(let x=0;x<1<<n;x++){let a=0,b=0;for(const it of items)a^=value([...coset(s,it.a),...it.H],x);for(const A of out)b^=value(A,x);assert(a===b,"general rewrite");stats.generalCorePointChecks++}stats.generalCoreInstances++
  }
  return stats
}
console.log(JSON.stringify(check3(),null,2));
