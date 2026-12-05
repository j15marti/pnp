"use strict";
function check(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
 const range=n=>Array.from({length:n},(_,i)=>i);
 const chi=(a,b)=>pc(a&b)%2?-1:1;
 const odd=L=>range(1<<L).filter(z=>pc(z)%2);
 const choose=(n,k)=>{if(k<0||k>n)return 0n;let c=1n;for(let i=1;i<=k;i++)c=c*BigInt(n-i+1)/BigInt(i);return c};
 const gcd=(a,b)=>{if(a<0n)a=-a;if(b<0n)b=-b;while(b){[a,b]=[b,a%b]}return a};
 let checks={dualCharacters:0,localRecovery:0,exactRankTests:0,weightedRankTests:0,momentTwins:0,momentEqualities:0,deletedGuardWitnesses:0};
 // Exact rational row span via fraction-free integer elimination and gcd.
 function admits(V,w,D){
   const masks=range(1<<w.length).filter(s=>w.reduce((r,t,i)=>r+((s>>i)&1)*t,0)<=D);
   const piv=Array(masks.length).fill(null);
   function reduce(row,insert){
     for(let j=0;j<row.length;j++){
       if(row[j]===0n)continue;
       let p=piv[j];
       if(!p){if(insert){let g=0n;for(let k=j;k<row.length;k++)g=gcd(g,row[k]);if(row[j]<0n)g=-g;for(let k=j;k<row.length;k++)row[k]/=g;piv[j]=row;}return true}
       let a=p[j],b=row[j];for(let k=j;k<row.length;k++)row[k]=a*row[k]-b*p[k];
       let g=0n;for(let k=j+1;k<row.length;k++)g=gcd(g,row[k]);if(g>1n)for(let k=j+1;k<row.length;k++)row[k]/=g;
     }return false;
   }
   for(let v of V)reduce(masks.map(s=>(s&v)===s?1n:0n),true);
   return reduce(masks.map(s=>s===0?1n:0n),false);
 }
 function lift(V,Ls){
   let result=[];for(let v of V){let cur=[0],off=0;for(let i=0;i<Ls.length;i++){let L=Ls[i],z=(v>>i)&1?odd(L):[0];cur=cur.flatMap(a=>z.map(b=>a|(b<<off)));off+=L}result.push(...cur)}return result;
 }
 for(let L=3;L<=11;L++){
   const t=Math.ceil(L/2),lo=range(1<<L).filter(s=>pc(s)<t),O=odd(L);
   const weight=O.map(z=>lo.reduce((a,s)=>a+chi(s,z),0));
   for(let s of lo){assert(O.reduce((a,z,i)=>a+weight[i]*chi(s,z),0)===(1<<(L-1)),"signed measure");checks.dualCharacters++}
   let a=(1<<Math.floor(L/2))-1,b=((1<<L)-1)^a;
   for(let z of [0,...O]){assert(1-(chi(a,z)+chi(b,z))/2===+(z!==0),"local recovery");checks.localRecovery++}
 }
 for(let s=1;s<8;s++){
   let V=[1,2,3].filter((v,i)=>(s>>i)&1);
   for(let Ls of [[3,3],[3,4],[4,4]]){
      let w=Ls.map(x=>Math.ceil(x/2)),W=lift(V,Ls),D=0;
      while(!admits(V,w,D))D++;
      assert(!admits(W,Array(Ls[0]+Ls[1]).fill(1),D-1),"lift lower");
      assert(admits(W,Array(Ls[0]+Ls[1]).fill(1),D),"lift upper");
      checks.exactRankTests+=2;
   }
 }
 // Independent weighted character formula, arbitrary affine image on <=5 bits.
 let seed=20261205;function rnd(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n}
 function span(rows){let v=new Set([0]);for(let r of rows)for(let a of [...v])v.add(a^r);return [...v]}
 for(let i=0;i<300;i++){
   let m=2+rnd(4),A=span(range(rnd(m+1)).map(()=>rnd(1<<m))),b=rnd(1<<m);
   if(A.includes(b))continue;
   let V=A.map(a=>a^b),w=range(m).map(()=>1+rnd(7)),weight=s=>w.reduce((a,x,j)=>a+((s>>j)&1)*x,0),D=Infinity;
   for(let lam=1;lam<(1<<m);lam++)if(chi(lam,b)===-1&&A.every(a=>chi(lam,a)===1)){
      for(let s=lam;;s=(s-1)&lam){D=Math.min(D,Math.max(weight(s),weight(lam^s)));if(!s)break}
   }
   assert(Number.isFinite(D),"dual exists");assert(!admits(V,w,D-1)&&admits(V,w,D),"weighted exact rank");
   checks.weightedRankTests+=2;
 }
 // Uniform original and selector image counts; parity DP over number of active bits.
 function hist(m,L){let dp=[Array(m*L+1).fill(0n),Array(m*L+1).fill(0n)];dp[0][0]=1n;
   for(let i=0;i<m;i++){
      let next=[Array(m*L+1).fill(0n),Array(m*L+1).fill(0n)];
      for(let p=0;p<2;p++)for(let j=0;j<=i*L;j++)if(dp[p][j]){
        next[p][j]+=dp[p][j]*(1n<<BigInt(L-1));
        for(let k=1;k<=L;k+=2)next[p^1][j+k]+=dp[p][j]*choose(L,k);
      }dp=next;
   }return dp;
 }
 for(let m=4;m<=12;m+=2)for(let L=3;L<=10;L++){
   let [a,b]=hist(m,L);
   assert(a[0]===1n<<BigInt(m*(L-1))&&b[0]===0n,"twin SAT");
   for(let j=0;j<=m;j++){let diff=a.reduce((s,x,i)=>s+(x-b[i])*choose(i,j),0n);
     assert(diff===(j<m?0n:BigInt(L)**BigInt(m)*(1n<<BigInt(m*(L-2)))),"first moment gap");checks.momentEqualities++}
   checks.momentTwins++;
   function cycle(z,bits){let x=[0];for(let i=0;i<z.length-1;i++)x.push(x[i]^z[i]^bits[i]);assert((x[x.length-1]^x[0]^bits[bits.length-1])===z[z.length-1],"cycle closure");return x;}
   const e=(n,i)=>range(n).map(j=>+(i===j));
   for(let a0=0;a0<m;a0++)for(let b0=0;b0<L;b0++){
     let v=e(m,a0),b=e(m,0),x=cycle(v,b);let violated=0;
     for(let i=0;i<m;i++){let z=e(L,i===a0?b0:0),u=cycle(z,e(L,0));
       for(let j=0;j<L;j++){let flag=(x[i]^x[(i+1)%m]^b[i])&(u[j]^u[(j+1)%L]^+(j===0));if(flag){assert(i===a0&&j===b0,"wrong deleted guard");violated++}}
     }assert(violated===1,"one guard");checks.deletedGuardWitnesses++;
   }
 }
 return checks;
}
console.log(JSON.stringify(check(),null,2));
