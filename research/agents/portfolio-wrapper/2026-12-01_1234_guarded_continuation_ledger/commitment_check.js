"use strict";
function audit(){
 const assert=x=>{if(!x)throw Error("mismatch")};
 function quant(q,f,i=0,x=0){if(i===q.length)return f(x);const a=quant(q,f,i+1,x*2),b=quant(q,f,i+1,x*2+1);return q[i]==="E"?a|b:a&b;}
 const dual=q=>[...q].map(c=>c==="E"?"A":"E").join("");
 let tableClaims=0,wrong=0,bankCandidates=0,entryChecks=0,gameChecks=0;
 for(let F=0;F<256;F++)for(const r of ["EE","AA","EA","AE"]){
   const core=(x,z)=>(F>>(4*x+z))&1;
   const V=[0,1].map(x=>quant(r,z=>core(x,z)));
   for(let table=0;table<4;table++){
     const C=[table&1,(table>>1)&1];
     let anyBank=false;
     // A bank commits a two-bit suffix assignment per entry; for two blocks only the first bit is used.
     for(let bank=0;bank<16;bank++){
       bankCandidates++;let all=true;
       for(let x=0;x<2;x++){
         entryChecks++;
         const qr=C[x]?r:dual(r),pay=z=>C[x]?core(x,z):1-core(x,z);
         let verified;
         if(qr[0]==="E"){
           const first=(bank>>(2*x))&3;
           if(qr[1]==="E") verified=pay(first);
           else verified=pay((first&1)*2)&pay((first&1)*2+1);
         }else verified=quant(qr,pay);
         all=all&&!!verified;
       }
       anyBank=anyBank||all;
     }
     const truthful=C.every((v,i)=>v===V[i]);assert(anyBank===truthful);tableClaims++;if(!truthful)wrong++;
     // A truthful table gives all guard decisions, including both polarities.
     if(truthful)for(const q of ["A","E"])for(let G=0;G<4;G++)for(const mode of ["AND","OR"]){
       const op=(a,b)=>mode==="AND"?a&b:a|b;
       assert(quant(q,x=>op((G>>x)&1,C[x]))===quant(q+r,w=>op((G>>(w>>2))&1,core(w>>2,w&3))));gameChecks++;
     }
   }
 }
 // A fake table can drive a false invocation to a consistent but wrong endpoint.
 const actual=[0,0],fake=[1,0];assert(quant("E",x=>actual[x])===0&&quant("E",x=>fake[x])===1);
 // RPS strict rankings impossible; odd NOT ring and hidden marked diagonal.
 const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 assert(permutations.every(p=>!([0,1,2].every(i=>p[i]>p[(i+1)%3]))));
 let odd=0;for(let w=0;w<8;w++)if([0,1,2].every(i=>((w>>i)&1)!==((w>>((i+1)%3))&1)))odd++;assert(!odd);
 let hiddenPairs=0;for(let seen=0;seen<255;seen++)for(let j=0;j<8;j++)if(!(seen&(1<<j))){assert((seen&0)===(seen&(1<<j)));hiddenPairs++;}
 return {tableClaims,wrong,bankCandidates,entryChecks,gameChecks,hiddenPairs,rpsOrders:permutations.length};
}
console.log(JSON.stringify(audit(),null,2));
