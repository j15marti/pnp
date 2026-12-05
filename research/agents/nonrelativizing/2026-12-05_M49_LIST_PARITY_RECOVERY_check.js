'use strict';
// Finite semantic checks only: zero-extension interpolator on small truth tables.
function check(){
 let seed=20261205>>>0; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const eq=(a,b)=>{if(!a)throw Error(b)};
 let cases=0, targets=0, rounds=0, roundtrips=0, coverage=0, parityRows=0;
 for(let M=4;M<=10;M++)for(let L=1;L<=Math.min(4,M);L++)for(let k=1;k<=Math.min(3,Math.floor(M/L));k++)for(let trial=0;trial<10;trial++){
   const salt=rnd(0x100000),mode=trial%2,base=mode?2**(L-1):2**L-1;
   function list(mask,labels,j){
     let z=(salt^Math.imul(mask+1,0x9e3779b1)^Math.imul(labels+17,0x85ebca6b)^j)>>>0;
     const set=[];let len=1+(z%L);
     while(set.length<len){z=(Math.imul(z,1664525)+1013904223)>>>0;let i=(z>>>12)%M;if(!set.includes(i))set.push(i)}
     return set;
   }
   function stage(mask,labels,j){
     const ls=list(mask,labels,j), fresh=ls.filter(i=>!(mask>>i&1)), chosen=fresh.slice();
     for(let i=0;chosen.length<L&&i<M;i++)if(!(mask>>i&1)&&!chosen.includes(i))chosen.push(i);
     eq(chosen.length===L,"padding");
     return {ls,fresh,chosen};
   }
   let nsuccess=0;
   for(let y=0;y<2**M;y++){
     targets++;let mask=0,labels=0,code=0,ok=true;
     for(let j=0;j<k;j++){
       const {ls,fresh,chosen}=stage(mask,labels,j);
       const errors=ls.reduce((a,i)=>a+((y^labels)>>i&1),0);
       if(mode?errors%2===0:errors===0){ok=false;break}
       eq(fresh.length>0,"fresh");let pattern=0;
       chosen.forEach((i,b)=>pattern|=(y>>i&1)<<b);
       let digit;
       if(mode){
         eq(pop(pattern&((1<<fresh.length)-1))%2===1,"parity");
         digit=pattern>>1;const v=digit<<1;
         eq((v|((pop(v&((1<<fresh.length)-1))%2)^1))===pattern,"pivot");
         parityRows++;
       }else{eq(pattern!==0,"excluded");digit=pattern-1;}
       eq(digit>=0&&digit<base,"digit range");code=code*base+digit;
       chosen.forEach(i=>{mask|=1<<i;labels|=y&(1<<i)});rounds++;
     }
     if(!ok)continue;
     nsuccess++;let digits=Array(k);for(let j=k-1;j>=0;j--){digits[j]=code%base;code=Math.floor(code/base)}
     eq(code===0,"mixed radix");
     let dm=0,dy=0;
     for(let j=0;j<k;j++){
       const {fresh,chosen}=stage(dm,dy,j);let pattern=digits[j]+1;
       if(mode){pattern=digits[j]<<1;pattern|=(pop(pattern&((1<<fresh.length)-1))%2)^1;}
       chosen.forEach((i,b)=>{dm|=1<<i;dy|=(pattern>>b&1)<<i});
     }
     eq(dm===mask&&dy===labels,"replay");
     eq((dy|(y&~dm))===y,"completion");roundtrips++;
   }
   eq(nsuccess<=base**k*2**(M-k*L),"count");cases++;
 }
 // Exhaustively verify target-independent random-list success, with replacement.
 for(let M=2;M<=8;M++)for(let L=1;L<=4;L++)for(let d=0;d<=M;d++){
   let successes=0;for(let z=0;z<M**L;z++){let q=z,hit=false;for(let j=0;j<L;j++){hit ||= q%M<d;q=Math.floor(q/M)} successes+=+hit;}
   eq(successes===M**L-(M-d)**L,"random list probability");coverage++;
 }
 return {cases,targets,rounds,roundtrips,coverage,parityRows,assertionFailures:0};
}
console.log(JSON.stringify(check(), null, 2));
