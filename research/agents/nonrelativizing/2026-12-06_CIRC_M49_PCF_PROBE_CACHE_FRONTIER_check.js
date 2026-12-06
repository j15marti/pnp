"use strict";
function main(){
 const pop=x=>{let k=0;while(x){x&=x-1;k++}return k};
 const ok=(x,msg)=>{if(!x)throw Error(msg)};
 const bin=(n,k)=>{let a=1;for(let j=1;j<=k;j++)a=a*(n-j+1)/j;return Math.round(a)};
 const counts={parityFibers:0,sensitivityFamilies:0,equalityFibers:0,blockQueries:0,shellCoverSteps:0,shellDecisions:0,virtualClauses:0};
 const agreement=m=>{let N=1<<m;return Array.from({length:N},(_,z)=>Array.from({length:N},(_,S)=>{let A=0;for(let y=0;y<N;y++)if(((z^y)&S)===0)A|=1<<y;return A}))};
 const maxeq={};
 for(let m=1;m<=4;m++){
  let N=1<<m, A=agreement(m),all=(1<<N)-1;
  let odd=0;for(let x=0;x<N;x++)if(pop(x)%2)odd|=1<<x;
  const exclude=(F,z)=>{let b=m+1;for(let S=0;S<N;S++)if(!(F&A[z][S]))b=Math.min(b,pop(S));return b};
  for(let F=odd;F;F=(F-1)&odd){
   let k=1;
   for(let z=0;z<N;z++)if(!(odd>>z&1))k=Math.max(k,exclude(F,z));
   ok(BigInt(pop(F))**BigInt(k)<=2n**BigInt(m*k-m),"PPZ parity fiber");
   counts.parityFibers++;
  }
  if(m<=3)for(let neg=1;neg<=all;neg++){
   for(let F=neg;F;F=(F-1)&neg){
    let k=1;for(let z=0;z<N;z++)if(!(neg>>z&1))k=Math.max(k,exclude(F,z));
    let sum=0;
    for(let y=0;y<N;y++)if(F>>y&1){let sig=0;for(let j=0;j<m;j++)if(!(neg>>(y^(1<<j))&1))sig++;sum+=Math.pow(2,-m+sig/k)}
    ok(sum<=1+1e-10,"weighted PPZ");counts.sensitivityFamilies++;
   }
  }
  let M=Array(m+1).fill(0);
  for(let F=1;F<=all;F++){
   let t=0;
   for(let y=0;y<N;y++)if(F>>y&1){
    let best=m;for(let S=0;S<N;S++)if((F&A[y][S])===(1<<y))best=Math.min(best,pop(S));
    t=Math.max(t,best);
   }
   let size=pop(F);let sum=0;for(let j=0;j<=m-t;j++)sum+=bin(m,j);
   ok(size*sum<=N*bin(m,t),"Meshulam fiber");
   for(let q=t;q<=m;q++)M[q]=Math.max(M[q],size);
   counts.equalityFibers++;
  }
  maxeq[m]=M;
 }
 for(let m=1;m<=8;m++){
  let N=1<<m;
  for(let t=0;t<m;t++){
   let k=t+1,B=Math.ceil(m/k);
   for(let y=0;y<N;y++)if(pop(y)%2){
    let cache=0;
    for(let b=0;b<B-1;b++){let mask=((1<<Math.min(k,m-b*k))-1)<<(b*k);cache|=(pop(y&mask)%2)<<b}
    let pLast=1^(pop(cache)%2);
    for(let z=0;z<N;z++)if(!(pop(z)%2)){
     let b=0;for(;b<B;b++){let mask=((1<<Math.min(k,m-b*k))-1)<<(b*k);let p=b===B-1?pLast:cache>>b&1;if((pop(z&mask)%2)!==p)break}
     ok(b<B,"differing block");
     let start=b*k,end=Math.min(m,start+k),j=start,reads=0;
     for(;j<end-1;j++){reads++;if((y^z)>>j&1)break}
     ok(reads<=t&&((y^z)>>j&1)===1,"block decoder");counts.blockQueries++;
    }
   }
  }
 }
 for(let m=1;m<=7;m++){
  let N=1<<m;
  for(let t=0;t<=Math.floor(m/2);t++){
   let shell=Array.from({length:N},(_,x)=>x).filter(x=>pop(x)===t), uncovered=new Set(Array.from({length:N},(_,x)=>x).filter(x=>pop(x)!==t));
   let C=[0],G=[];
   while(uncovered.size){
    let best=null,bestA=-1;
    for(let a=0;a<N;a++){let U=new Set([...uncovered].filter(x=>uncovered.has(x^a)));if(best===null||U.size<best.size){best=U;bestA=a}}
    ok(best.size*N<=uncovered.size**2,"cover doubling");
    ok(!C.includes(bestA),"independent shift");
    C=C.concat(C.map(x=>x^bestA));G.push(bestA);uncovered=best;counts.shellCoverSteps++;
   }
   ok(G.length<=Math.min(m,Math.ceil(m-Math.log2(shell.length)+Math.log2(m+1))),"cover dimension");
   for(let y=0;y<N;y++){
    let a=C.find(c=>pop(y^c)===t);ok(a!==undefined,"cover all");
    for(let z=0;z<N;z++){
     let d=z^a,ans=false,reads=0;
     if(pop(d)===t){ans=true;for(let j=0;j<m;j++)if(d>>j&1){reads++;if(((y^a)>>j&1)===0){ans=false;break}}}
     ok(ans===(y===z)&&reads<=t,"shell decoder");counts.shellDecisions++;
    }
   }
  }
 }
 let seed=314159;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let m=2;m<=6;m++){
  let N=1<<m;
  for(let trial=0;trial<100;trial++){
   let t=rand(m),rules=Array.from({length:N},()=>Array.from({length:2**(t+1)},()=>rand(m+1)));
   function run(z,y){let node=1,S=0;for(let d=0;d<t;d++){let j=rules[z][node]%m;S|=1<<j;node=2*node+(y>>j&1)}let j=rules[z][node];return {S,j}}
   const clauses=[];
   for(let z=0;z<N;z++)if(!(pop(z)%2)){let {S,j}=run(z,z);if(j<m)S|=1<<j;clauses.push([z,S])}
   for(let y=0;y<N;y++)if(pop(y)%2){
    let good=true;for(let z=0;z<N;z++)if(!(pop(z)%2)){let {j}=run(z,y);if(j>=m||!((y^z)>>j&1)){good=false;break}}
    if(good)ok(clauses.every(([z,S])=>((y^z)&S)!==0),"virtual-path clause");
    counts.virtualClauses++;
   }
  }
 }
 return {counts,maxeq,total:Object.values(counts).reduce((a,b)=>a+b,0)};
}
console.log(JSON.stringify(main(),null,2));
