"use strict";
function check(){
 const counts={distribution:0,probability:0,separation:0,runRank:0,parityExtraction:0};
 const ok=(v,k)=>{if(!v)throw Error(k);counts[k]++};
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const binom=(n,k)=>{if(k<0||k>n)return 0n;k=Math.min(k,n-k);let b=1n;for(let i=1;i<=k;i++)b=b*BigInt(n-i+1)/BigInt(i);return b};
 for(let M=32;M<=256;M+=8){
   const D=Math.floor(M/16);
   for(let k=2;k<=D;k+=2){
     let r=k/2,m=M-k,den=binom(M,k),tot=0n,tail=0n;
     for(let z=0;z<=m;z++){
       const v=binom(z+r-1,r-1)*binom(m-z+r,r);
       tot+=v;if(z<=D)tail+=v;
     }
     ok(tot===den,"distribution");
     ok(Number(tail)/Number(den)<=Math.exp(-k/32),"probability");
   }
 }
 let seed=0x12345678;
 const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
 const gfRank=xs=>{let rows=[];for(let x of xs){for(const r of rows)x=Math.min(x,x^r);if(x){rows.push(x);rows.sort((a,b)=>b-a)}}return rows.length};
 for(let M=5;M<=10;M++){
   const D=Math.floor(M/2)-1,N=1<<M,full=N-1;
   const perms=[];
   for(let j=0;j<160;j++){
     const a=Array.from({length:M},(_,i)=>i);
     for(let i=M-1;i>0;i--){let k=Math.floor(rnd()/4294967296*(i+1));[a[i],a[k]]=[a[k],a[i]]}
     perms.push(a,a.slice().reverse());
   }
   for(let W=1;W<N;W++){
     if(pop(W)>D||pop(W)%2)continue;
     let best=0;
     for(const pi of perms){let p=0,z=0;for(const v of pi){if(W>>v&1)p^=1;else z+=p}best=Math.max(best,z)}
     ok(best>D,"separation");
   }
   for(let A=1;A<N;A++){
     if(pop(A)>D)continue;
     for(let K=0;K<N;K++){
       if((A&K)||pop(A|K)>D)continue;
       const B=full^(A|K),rows=[];
       for(const pi of perms){
         let row=0;
         for(const i of pi){
           if(K>>i&1)continue;
           if(A>>i&1)row|=1<<i;
           else{if(row)rows.push(row);row=0}
         }
       }
       ok(gfRank(rows)===pop(A),"runRank");
       const x=rnd()&full,pi=perms[rnd()%perms.length];
       let prefix=0,firstA=null,kxor=0,row=0,prev=null;
       for(const i of pi){
         const bit=x>>i&1;
         if(K>>i&1){if(firstA!==null)kxor^=bit;prefix^=bit;continue}
         if(A>>i&1){
           if(prev!=="A"){firstA=prefix;kxor=0;row=0}
           row|=1<<i;prev="A";
         }else{
           if(prev==="A"){
             ok((prefix^firstA^kxor)===(pop(row&x)&1),"parityExtraction");
             firstA=null;
           }
           prev="B";
         }
         prefix^=bit;
       }
     }
   }
 }
 return {counts,total:Object.values(counts).reduce((a,b)=>a+b,0)}
}
console.log(JSON.stringify(check(),null,2));
