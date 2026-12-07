'use strict';
function check2(){
let checks=0,st=0xA12F9B33;function rnd(n){st^=st<<13;st^=st>>>17;st^=st<<5;return (st>>>0)%n}function ok(v){checks++;if(!v)throw Error("check "+checks)}function pc(x){let a=0;while(x){x&=x-1;a++}return a}function bit(x,i){return x>>>i&1}function mix(x){x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0}function span(rows,b){let v=0;for(let j=0;j<rows.length;j++)if(bit(b,j))v^=rows[j];return v}
let table=0,rank=0,distance=0,packing=0;
for(let len=1;len<=7;len++)for(let mask=0;mask<2**len;mask++){
 let schedule=Array.from({length:len},(_,j)=>bit(mask,j)?"R":"H");
 for(let trial=0;trial<24;trial++){
  let x=rnd(256),z=rnd(256),key=rnd(65536),idx=rnd(8),p=rnd(16);
  function reply(j,u,v){return mix(key^x^(z<<8)^(j<<16)^(u<<20)^Math.imul(v+1,13579))&1}
  let rows=new Map(),c=0;
  for(let j=0;j<len;j++){
   if(schedule[j]==="R"){c++;continue}
   for(let u=0;u<2**c;u++){let v=0,b=0,prior=0;
    for(let l=0;l<j;l++){if(schedule[l]==="R"){prior=2*prior+bit(u,c-1-b);b++}else v=2*v+reply(l,prior,v)}
    rows.set(j+":"+u,reply(j,u,v));
   }
  }
  let u=0,v=0,ur=0,vr=0;
  for(let j=0;j<len;j++){
   if(schedule[j]==="R"){u=2*u+(bit(x,(v+idx+j)%8)^bit(p,j%4));ur=2*ur+(bit(x,(vr+idx+j)%8)^bit(p,j%4))}
   else{v=2*v+reply(j,u,v);vr=2*vr+rows.get(j+":"+ur)}
   ok(u===ur&&v===vr);table++;
  }
 }
}
for(let n=3;n<=10;n++)for(let k=2;k<=Math.min(6,n);k++)for(let trial=0;trial<240;trial++){
 let s=rnd(3),m=rnd(k),A=Array.from({length:k},()=>rnd(2**n)),P=Array.from({length:s},()=>rnd(2**n)),G=Array.from({length:m},()=>rnd(2**n));
 let d=n+1;for(let b=1;b<2**k;b++)for(let p=0;p<2**s;p++)d=Math.min(d,pc(span(A,b)^span(P,p)));
 // Find the cheapest coordinate correction for each row, with arbitrary tie breaking.
 let U=[],E=[],q=0;
 for(let i=0;i<k;i++){let best=n+1,uu=0,ee=0;
  for(let u=0;u<2**m;u++)for(let p=0;p<2**s;p++){let e=A[i]^span(G,u)^span(P,p),wt=pc(e);if(wt<best){best=wt;uu=u;ee=e}}
  U.push(uu);E.push(ee);q=Math.max(q,best);
 }
 let dk=k+1,count=1;
 for(let b=1;b<2**k;b++)if(span(U,b)===0){dk=Math.min(dk,pc(b));count++;ok(pc(span(E,b))<=q*pc(b));rank++}
 ok(count>=2**(k-m));rank++;
 ok(d<=q*dk);distance++;
 if(d>0){ok(q>0);distance++;let rad=Math.floor((Math.ceil(d/q)-1)/2),V=0;for(let b=0;b<2**k;b++)if(pc(b)<=rad)V++;ok(V<=2**m);packing++}
}
return {checks,table,rank,distance,packing}
}
console.log(check2());
