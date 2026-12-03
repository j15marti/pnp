'use strict';
function checkSorted(){
 let tests=0,bad=0,lookups=0;
 const n=3;
 const tuple=m=>[m%3,Math.floor(m/3)%3,Math.floor(m/9)%3];
 for(let mask=0;mask<8;mask++){
   const addr=[0,1,2].map(i=>(mask>>i)&1);
   const canonical=[0,1,2].sort((i,j)=>addr[i]-addr[j]||i-j);
   for(let p0=0;p0<27;p0++)for(let s0=0;s0<27;s0++){
     const p=tuple(p0),s=tuple(s0);
     const inverse=p.every((i,j)=>s[i]===j);
     const sorted=p.every((i,j)=>j===0||addr[p[j-1]]<addr[i]||(addr[p[j-1]]===addr[i]&&p[j-1]<i));
     const ok=inverse&&sorted;
     const truth=p.every((i,j)=>i===canonical[j])&&s.every((j,i)=>canonical[j]===i);
     if(ok!==truth)throw Error("permutation validation mismatch");
     tests++;if(!ok)bad++;
     if(ok)for(let a=0;a<3;a++){
       let l=0,r=n;while(l<r){const m=(l+r)>>1;if(addr[p[m]]<=a)l=m+1;else r=m;}
       const found=l&&addr[p[l-1]]===a?p[l-1]:-1;
       const want=addr.lastIndexOf(a);
       if(found!==want)throw Error("last write lookup");
       lookups++;
     }
   }
 }
 return {tests,rejected:bad,lookups,discrepancies:0};
}
console.log(JSON.stringify(checkSorted()));
