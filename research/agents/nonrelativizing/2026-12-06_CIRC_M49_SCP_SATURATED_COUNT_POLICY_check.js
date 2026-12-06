"use strict";
function check(){
const counts={threshold:0,degree:0,dispute:0,recovery:0,capacity:0};
function assert(x){if(!x)throw Error("assertion failed")}
function pop(x){let s=0;while(x){x&=x-1;s++}return s}
function thresholdCircuit(bits,K){
 const D=bits.length;let v=bits.slice(),g=0,c=D-K;
 for(let l=0;v.length>1;l++){
  let next=[];
  while(v.length>2){let a=v.pop(),b=v.pop(),d=v.pop();next.push(((a^b)&(a^d))^a);v.push(a^b^d);g++}
  let a=v[0],b=v[1];next.push((a&b)^(((c>>l)&1)*(a^b)));g++;v=next;
 }return [v[0],g]
}
for(const D of [1,2,4,8,16])for(let K=1;K<=D;K++){
 let parity=0;
 for(let y=0;y<(1<<D);y++){
 const [v,g]=thresholdCircuit(Array.from({length:D},(_,i)=>(y>>i)&1),K);
 assert(v===+(pop(y)>=K)&&g===D-1);parity^=v;counts.threshold++;
 }assert(parity===1);counts.degree++;
}
function rangeCount(Y,a,b,K){let r=0;for(let i=a;i<b;i++)r+=(Y>>i)&1;return Math.min(r,K)}
function dispute(H,L,D,K){
 let a=0,b=D;assert(rangeCount(H,a,b,K)>rangeCount(L,a,b,K));
 while(b-a>1){let m=(a+b)/2;
 if(rangeCount(H,a,m,K)>rangeCount(L,a,m,K))b=m;else a=m;
 assert(rangeCount(H,a,b,K)>rangeCount(L,a,b,K));
 }return a
}
function select(Y,r,D){let S=0;for(let i=0;i<D&&pop(S)<r;i++)if((Y>>i)&1)S|=1<<i;return S}
for(const D of [1,2,4,8])for(let K=1;K<=D;K++)for(let Y=0;Y<(1<<D);Y++){
 let r=Math.min(K,pop(Y)),P=select(Y,r,D),S=0;
 for(let i=0;i<r;i++){let a=dispute(P,S,D,K);assert(((Y>>a)&1)===1&&((S>>a)&1)===0);S|=1<<a;counts.recovery++}
 assert(pop(S)===r);
 let compatible=0;
 for(let Z=0;Z<(1<<D);Z++){
 let s=Math.min(K,pop(Z));
 if(s<r){let a=dispute(P,Z,D,K);assert(((Y>>a)&1)===1);counts.dispute++}
 if(s>r){let a=dispute(Z,P,D,K);assert(((Y>>a)&1)===0);counts.dispute++}
 if(r===K?((P&Z)===P):Z===Y)compatible++;
 }
 assert(compatible===(r===K?2**(D-K):1));counts.capacity++;
}
return counts
}
console.log(JSON.stringify(check()));
