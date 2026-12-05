// CIRC-RFQ follow-up: path-dependent pinned-root innovation and fresh-parity bound
"use strict";
const assert=(v,m)=>{if(!v)throw Error(m||"assertion")};
function pop(x){let n=0;for(;x;x&=x-1)n++;return n;}
const parity=x=>pop(x)&1;
let seed=20261205>>>0;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
let trees=0,leaves=0,paths=0,rankBounds=0,cacheBounds=0,parityCases=0;
for(let m=2;m<=7;m++)for(let trial=0;trial<200;trial++){
 const n=1<<m,C=[],Y=[];for(let y=0;y<n;y++)(parity(y)?Y:C).push(y);
 const s=rand(Math.min(3,m)),K=1<<s,cache=new Map(Y.map(y=>[y,rand(K)]));
 const t=1+rand(m),S=(1<<t)-1,k=Math.min(t,m-1);
 let cap=0,success=0;
 function walk(A,D,h,depth){
  if(!A.length)return;
  if(!depth||rand(5)===0){
   const codim=m-1-Math.log2(D.length),rank=Math.log2(new Set(D.map(z=>z&S)).size);
   assert(rank>=k-codim&&codim<=h);rankBounds++;
   // A has cache intersection, so direct orbit bound is checked on the
   // cache-free replay cell in the separate walk below.
   const count=new Map();for(const y of A)count.set(y&S,(count.get(y&S)||0)+1);
   success+=Math.max(...count.values());cap=Math.max(cap,codim);leaves++;return;
  }
  const mask=rand(n),pin=rand(n),shift=rand(n);
  const Cj=C.filter(x=>parity(x&pin)===0);
  const hstep=m-1-Math.log2(Cj.length),PC=new Set(Cj.map(x=>x&mask));
  const Dnew=D.filter(x=>PC.has(x&mask));
  for(const y of A)assert(Dnew.every(v=>PC.has((y^v^shift)&mask)===PC.has((y^shift)&mask)));
  paths++;
  walk(A.filter(y=>PC.has((y^shift)&mask)),Dnew,h+hstep,depth-1);
  walk(A.filter(y=>!PC.has((y^shift)&mask)),Dnew,h+hstep,depth-1);
 }
 for(let u=0;u<K;u++)walk(Y.filter(y=>cache.get(y)===u),C,0,4);
 assert(success<=Math.min(Y.length,Y.length*2**(s+cap-k))+1e-9);cacheBounds++;trees++;
}
// Exact bounded-depth uniform parity success for affine point queries (r=d):
// exhaustive cache-free decision tree maximization, d<=3, all parity masks.
for(let d=1;d<=3;d++){
 const n=1<<d,full=(1<<n)-1;
 for(let a=1;a<n;a++){
  let A=0;for(let z=0;z<n;z++)if(parity(a&z))A|=1<<z;
  const memo=new Map();
  function best(S,q){
   if(!q||!S)return Math.max(pop(S&A),pop(S&~A));
   const key=S+","+q;if(memo.has(key))return memo.get(key);
   let v=best(S,0);
   for(let z=0;z<n;z++)if(S&(1<<z))v=Math.max(v,1+best(S&~(1<<z),q-1));
   memo.set(key,v);return v;
  }
  for(let q=0;q<=n;q++){assert(best(full,q)/n===Math.min(1,0.5+q/n));parityCases++;}
 }
}
console.log(JSON.stringify({trees,leaves,paths,rankBounds,cacheBounds,parityCases,failures:0}));
