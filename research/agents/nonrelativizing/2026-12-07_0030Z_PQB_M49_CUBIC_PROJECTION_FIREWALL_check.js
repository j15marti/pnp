"use strict";
function checker(){
 let seed=492607, nChecks={derivatives:0,quadraticCorrelations:0,systems:0,nonemptySections:0,soundPieces:0,normalizedProjections:0,coverInputs:0,prefixCounts:0,dyadicCounts:0,degreeBounds:0};
 function ok(x,msg){if(!x)throw Error(msg)}
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 function bit(){return rnd()>>>31}
 function pop(x){let s=0;while(x){s++;x&=x-1}return s}
 function cubic(x,m){let p=0;for(let i=0;i<m;i++)p^=Number(((x>>(3*i))&7)===7);return p}
 function masks(n){let a=[0];for(let i=0;i<n;i++){a.push(1<<i);for(let j=0;j<i;j++)a.push((1<<i)|(1<<j))}return a}
 function randomQ(n){return masks(n).filter(()=>bit())}
 function val(q,x){let p=0;for(const t of q)if((t&x)===t)p^=1;return p}
 function biasOK(s,N,m){return BigInt(Math.abs(s))**8n*32n**BigInt(m)<=BigInt(N)**8n*11n**BigInt(m)}
 function valuation(x){let s=0;while(x&&x%2===0){x/=2;s++}return s}
 let odd=0;
 for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let c=0;c<8;c++){
  const rank3=new Set([0,a,b,c,a^b,a^c,b^c,a^b^c]).size===8;
  for(let x=0;x<8;x++){let d=0;for(let mask=0;mask<8;mask++)d^=cubic(x^((mask&1)?a:0)^((mask&2)?b:0)^((mask&4)?c:0),1);ok(d===Number(rank3),"third derivative");nChecks.derivatives++}
  odd+=Number(rank3)
 }
 ok(odd===168,"independent directions");
 for(let m=1;m<=4;m++){
  let n=3*m,N=1<<n,ms=masks(n);
  for(let j=0;j<(m===1?128:96);j++){
   let q=m===1?ms.filter((_,i)=>(j>>i)&1):randomQ(n),s=0;
   for(let x=0;x<N;x++)s+=1-2*(cubic(x,m)^val(q,x));
   ok(biasOK(s,N,m),"quadratic correlation");nChecks.quadraticCorrelations++
  }
  let total=0;
  for(let x=0;x<N;x++){let a=0,p=0;for(let i=0;i<m;i++){let z=(x>>(3*i))&7;a|=(z&1)<<i;p^=(z&1)*((z>>1)&1)*((z>>2)&1)}ok(p===cubic(x,m),"cover selector");total+=p;nChecks.coverInputs++}
  ok(BigInt(total)===(8n**BigInt(m)-6n**BigInt(m))/2n,"exact count");
  // Prefix count from product of per-block signed sums.
  for(let d=0;d<=n;d++)for(let v=0;v<(1<<d);v++){
   let count=0;
   for(let x=v;x<N;x+=1<<d)count+=cubic(x,m);
   let product=1,volume=1;
   for(let i=0;i<m;i++){let sum=0,k=0;for(let x=0;x<8;x++){let good=true;for(let j=0;j<3;j++)if(3*i+j<d&&((x>>j)&1)!==((v>>(3*i+j))&1))good=false;if(good){sum+=1-2*cubic(x,1);k++}}product*=sum;volume*=k}
   ok(count===(volume-product)/2,"prefix product");nChecks.prefixCounts++
  }
 }
 // Random projected systems, with affine prefix-coordinate restrictions.
 for(let t=0;t<600;t++){
  let m=1+(rnd()%3),n=3*m,N=1<<n,c=rnd()%(n+1),d=n-c,k=rnd()%4,ell=rnd()%5;
  let prefix=rnd()&((1<<c)-1),qs=Array.from({length:ell},()=>randomQ(d+k)),counts=new Array(N).fill(0),num=0;
  for(let z=0;z<(1<<k);z++){
   let cnt=0,s=0,sound=true;
   for(let u=0;u<(1<<d);u++)if(qs.every(q=>val(q,u|(z<<d))===0)){
    let x=prefix|(u<<c);cnt++;counts[x]++;num++;s+=1-2*cubic(x,m);if(!cubic(x,m))sound=false;
   }
   ok(biasOK(s,N,m),"affine section correlation");nChecks.systems++;
   if(cnt){ok(cnt>=2**Math.max(0,d-2*ell),"minimum support");nChecks.nonemptySections++;
     if(sound){ok((2n**BigInt(8*(c+2*ell)))*11n**BigInt(m)>=32n**BigInt(m),"sound codim");nChecks.soundPieces++}}
  }
  ok(num%(2**Math.max(0,Math.ceil((d+k)/2)-ell))===0,"dyadic divisibility");nChecks.dyadicCounts++;
  let positive=counts.filter(x=>x>0),M=positive[0];
  if(positive.length&&positive.every(x=>x===M)){
   ok(M>=2**Math.max(0,k-2*ell),"fiber mass");
   let s=0;for(let x=0;x<N;x++)if(counts[x])s+=1-2*cubic(x,m);
   ok(biasOK(s,N*(2**(2*ell)),m),"normalized projection correlation");nChecks.normalizedProjections++;
   let table=Array.from({length:1<<d},(_,u)=>Number(counts[prefix|(u<<c)]>0));
   for(let j=0;j<d;j++)for(let x=0;x<table.length;x++)if(x&(1<<j))table[x]^=table[x^(1<<j)];
   let deg=Math.max(...table.map((x,i)=>x?pop(i):-1));
   ok(deg<=2*(ell+valuation(M))-k,"normalized degree");nChecks.degreeBounds++;
  }
 }
 // OR has one quadratic existential equation with even constant multiplicity.
 for(let n=2;n<=7;n++)for(let x=0;x<(1<<n);x++){let ct=0;for(let z=0;z<(1<<n);z++)ct+=pop(x&z)%2;ok(ct===(x?1<<(n-1):0),"OR normalized witness")}
 return nChecks
}
console.log(JSON.stringify(checker(),null,2));
