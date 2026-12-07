"use strict";
function runChecks(){
 const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
 function spaces(n){const all=[[0]], seen=new Set(["0"]);for(let i=0;i<all.length;i++){const s=all[i],ss=new Set(s);for(let v=1;v<1<<n;v++)if(!ss.has(v)){const t=s.concat(s.map(x=>x^v)).sort((a,b)=>a-b),key=t.join(",");if(!seen.has(key)){seen.add(key);all.push(t)}}}return all}
 function span(vs){let s=[0];for(let v of vs)if(!s.includes(v))s=s.concat(s.map(x=>x^v));return s}
 const dim=s=>Math.log2(s.length);
 let graphCases=0,affineChecks=0,profileChecks=0,generalizedChecks=0;
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 for(let n=1;n<=5;n++){
  const sp=spaces(n),edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edges.push([i,j]);
  const allowable=sp.map(s=>{let mask=0;for(let k=0;k<edges.length;k++){const [i,j]=edges[k];if(s.includes(1<<i)||s.includes(1<<j)||s.includes((1<<i)^(1<<j)))mask|=1<<k}return mask});
  for(let G=0;G<1<<edges.length;G++){let alpha=0;for(let I=0;I<1<<n;I++)if(edges.every(([i,j],k)=>!(G>>k&1)||!(I>>i&1)||!(I>>j&1)))alpha=Math.max(alpha,pop(I));
   let best=n;for(let k=0;k<sp.length;k++)if((allowable[k]&G)===G)best=Math.min(best,dim(sp[k]));assert(best===n-alpha,"cover identity");graphCases++}
  if(n<=4){
   for(let s of sp){let V=[];for(let x=0;x<1<<n;x++)if(s.every(v=>pop(v&x)%2===0))V.push(x);
    for(let y=0;y<1<<n;y++)for(let [i,j] of edges){let f=x=>((x>>i)&(x>>j)&1);let affine=V.every(x=>V.every(z=>(f(y)^f(y^x)^f(y^z)^f(y^x^z))===0));let rank1=s.includes(1<<i)||s.includes(1<<j)||s.includes((1<<i)^(1<<j));assert(affine===rank1,"affine criterion");affineChecks++}
   }
   for(let D of sp)if(D.length>1){let r=dim(D),weights=Array(r+1).fill(Infinity);for(let F of sp)if(F.length>1&&F.every(v=>D.includes(v))){let support=F.reduce((a,b)=>a|b,0);weights[dim(F)]=Math.min(weights[dim(F)],pop(support))}
    for(let E of sp)if(D.every(v=>E.includes(v))){let t=dim(E)-r;
     for(let q=1;q<=n;q++){let W=span(E.filter(v=>pop(v)<=q)), k=dim(W);for(let j=1;j<=r;j++){if(weights[j]>q*(t+j)){assert(k<t+j,"generalized weight bound");generalizedChecks++}}
      for(let J=0;J<1<<n;J++)if(pop(J)<=q){let U=E.filter(v=>(v&~J)===0);assert(U.every(v=>W.includes(v)),"local quotient");profileChecks++}
     }
    }
   }
  }
 }
 return {graphCases,affineChecks,profileChecks,generalizedChecks};
}
console.log(JSON.stringify(runChecks()));
