"use strict";
function check(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 let seed=0x29f7a4c1;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const parity=x=>{let v=0;while(x){v^=1;x&=x-1}return v};
 const choose=(n,k)=>{let c=1;for(let i=1;i<=k;i++)c=c*(n-i+1)/i;return c};
 let counts={models:0,maskQueries:0,exactBounds:0,correlationBounds:0,zeroProbeRank:0,fiberChecks:0};
 for(let trial=0;trial<300;trial++){
   const m=1+rng(6),n=1<<m,s=rng(m+1),M=m+(trial%3),full=(1<<m)-1;
   let V=[0];const target=rng(m+1);
   while(V.length<(1<<target)){let z=rng(n);if(!V.includes(z))V=V.concat(V.map(v=>v^z));}
   const d=target, sk=Array.from({length:n},(_,x)=>trial%4===0?x&((1<<s)-1):rng(1<<s));
   const probes=Array.from({length:M},(_,j)=>Array.from({length:n},(_,x)=>j<m?((x>>j)&1):rng(2)));
   const C=Array.from({length:1<<s},(_,a)=>Array.from({length:n},(_,x)=>x).filter(x=>sk[x]===a)).filter(A=>A.length);
   assert(new Set(Array.from({length:n},(_,x)=>V.map(z=>parity(x&z)).join(""))).size===1<<d,"rank signatures");counts.zeroProbeRank++;
   const qmax=Math.min(3,M), e=Array(qmax+1).fill(0), c=Array(qmax+1).fill(0);
   for(const z of V){
     counts.maskQueries++;
     for(const A of C){
       let memo=new Map();
       function rec(A,q){
         if(!A.length)return [0,0];
         const key=A.join(",")+"|"+q;if(memo.has(key))return memo.get(key);
         let sign=A.reduce((sum,x)=>sum+(parity(x&z)?-1:1),0);
         let exact=Math.abs(sign)===A.length?A.length:0,cor=Math.abs(sign);
         if(q&&exact!==A.length)for(let j=0;j<M;j++){
           let left=A.filter(x=>!probes[j][x]),right=A.filter(x=>probes[j][x]);if(!left.length||!right.length)continue;
           const a=rec(left,q-1),b=rec(right,q-1);exact=Math.max(exact,a[0]+b[0]);cor=Math.max(cor,a[1]+b[1]);
         }
         const val=[exact,cor];memo.set(key,val);return val;
       }
       for(let q=0;q<=qmax;q++){const [a,b]=rec(A,q);e[q]+=a;c[q]+=b;}
     }
   }
   let se=0,sc=0;
   for(let q=0;q<=qmax;q++){
     se+=choose(M,q)*2**q;sc+=choose(M,q)*2**(q/2);
     assert(e[q]/(n*V.length)<=2**(s-d)*se+1e-9,"early exact");
     assert(c[q]/(n*V.length)<=2**((s-d)/2)*sc+1e-9,"correlation");counts.exactBounds++;counts.correlationBounds++;
   }
   // Independent orthogonality and monochromatic-fiber bounds on arbitrary intersections.
   for(let j=0;j<12;j++){
      const A=C[rng(C.length)].filter(x=>probes[rng(M)][x]===1); // arbitrary fixed subset, not a simulated query
      if(!A.length)continue;
      const sums=V.map(z=>A.reduce((v,x)=>v+(parity(x&z)?-1:1),0));
      const mono=sums.filter(t=>Math.abs(t)===A.length).length;
      assert(mono*A.length<=V.length*2**(m-d),"mono fiber");
      assert(sums.reduce((v,t)=>v+t*t,0)<=V.length*2**(m-d)*A.length,"parseval fiber");
      counts.fiberChecks++;
   }
   counts.models++;
 }
 return counts;
}
console.log(JSON.stringify(check(), null, 2));
