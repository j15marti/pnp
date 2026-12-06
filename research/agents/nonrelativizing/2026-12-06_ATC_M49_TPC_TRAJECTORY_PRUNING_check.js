function checkTPC(){
 let checks=0, cases=0, traceCases=0, tailCases=0, constantCases=0;
 function assert(x){checks++;if(!x)throw Error("assertion "+checks)}
 function comp(n,k,arr=[],out=[]){if(k===1){out.push([...arr,n]);return out}for(let i=0;i<=n;i++)comp(n-i,k-1,[...arr,i],out);return out}
 const U=4, sentinel=0;
 for(let D=1;D<=9;D++)for(const cnt of comp(D,U))for(let th=1;th<=5;th++)for(let mask=0;mask<(1<<U);mask++){
   let valid=true, lost=0, kept=0;
   for(let i=0;i<U;i++){
     let b=(mask>>i)&1;
     if(b&&2*cnt[i]<th)valid=false;
     if(!b&&cnt[i]>=2*th)valid=false;
     if(b&&cnt[i]>0)kept|=1<<i; else lost+=cnt[i];
   }
   if(!valid)continue;
   assert(lost<=2*th*U);
   for(let bank=0;bank<(1<<U);bank++){
     let out=0, extra=0, bsize=0, psize=0;
     for(let i=0;i<U;i++){
       if((bank>>i)&1)bsize++;else{out+=cnt[i];if((kept>>i)&1)extra++}
       if(((kept|1<<sentinel)>>i)&1)psize++;
     }
     assert(extra*th<=2*out);
     assert(psize<=bsize+extra+1);
     // For every possible set of initially valid response labels, pruning raises error by <= discarded mass.
     for(let good=0;good<(1<<U);good++){
       let err=0,err2=0;
       for(let i=0;i<U;i++){
         if(!((good>>i)&1))err+=cnt[i];
         let j=(kept>>i)&1?i:sentinel;
         if(!((good>>j)&1))err2+=cnt[i];
       }
       assert(err2<=err+lost);
     }
     cases++;
   }
 }
 // Every observed trajectory: union flag count is at most cost+errors+new labels.
 for(let code=0;code<12**4;code++){
   let x=code,seen=0,newc=0,errs=0,cost=0,union=0;
   for(let j=0;j<4;j++){
     let d=x%12;x=Math.floor(x/12);let y=d%3, flags=Math.floor(d/3);
     let er=flags&1,co=(flags>>1)&1,ne=!(seen>>y&1);
     seen|=1<<y;newc+=+ne;errs+=er;cost+=co;union+=+(!!(er||co||ne));
   }
   assert(union<=errs+cost+newc);
   assert(newc===((seen&1)+((seen>>1)&1)+((seen>>2)&1)));
   traceCases++;
 }
 // All depth-3 adaptive Bernoulli trees with node probabilities 1/4 or 3/4.
 // Check domination of Bin(3,1/4) by exact integer path weights (denominator 4^3).
 for(let mask=0;mask<128;mask++){
   let hist=[0,0,0,0];
   for(let path=0;path<8;path++){
     let node=0,mass=1,num=0;
     for(let j=0;j<3;j++){
       let bit=(path>>j)&1,p=(mask>>node)&1?3:1;
       mass*=bit?p:4-p;num+=bit;node=2*node+1+bit;
     }
     hist[num]+=mass;
   }
   assert(hist.reduce((a,b)=>a+b,0)===64);
   let bin=[27,27,9,1],x=0,y=0;
   for(let i=0;i<=3;i++){x+=hist[i];y+=bin[i];assert(x<=y)}
   tailCases++;
 }
 // Check stated constants over q=1..24 and tape widths r>=7.
 for(let q=1;q<=24;q++)for(let r=7;r<=50;r++){
   const A=2**q,T=2**r,delta=(4096*q*A)**(-2),theta=delta/(16*(A+1)*T),lambda=theta*T/256;
   const Delta=(4*(A+1/T)+2*A*A)*delta+12*q*A*Math.sqrt(delta);
   assert(Delta<1/128);
   assert(2*theta*(A+1)*T<=delta/8*(1+1e-12));
   assert(2*lambda/theta<=T/128*(1+1e-12));
   assert(1/64+1/128+1/T<=1/32);
   assert(1-1/32-Delta>15/16);
   assert(lambda<delta/2);
   constantCases++;
 }
 return {checks,cases,traceCases,tailCases,constantCases};
}
console.log(JSON.stringify(checkTPC()));
