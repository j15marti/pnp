"use strict";
function binaryCheck(){
let counts={pairs:0,extracted:0,capacity:0};function ok(x){if(!x)throw Error("failed")}
function pop(x){let s=0;while(x){x&=x-1;s++}return s}
function pad(S,r,D,ban=0){for(let i=0;i<D&&pop(S)<r;i++)if(!((ban>>i)&1))S|=1<<i;ok(pop(S)===r);return S}
function count(Y,a,b,K){let r=0;for(let i=a;i<b;i++)r+=(Y>>i)&1;return Math.min(r,K)}
function descend(H,L,D,K){let a=0,b=D;while(b-a>1){let m=(a+b)/2;if(count(H,a,m,K)>count(L,a,m,K))b=m;else a=m;ok(count(H,a,b,K)>count(L,a,b,K))}return a}
for(const D of [1,2,4,8])for(let K=1;K<=D;K++)for(let Y=0;Y<(1<<D);Y++){
 const pos=pop(Y)>=K;let policy=pos?pad(0,K,D,((1<<D)-1)^Y):pad(Y,K-1,D);
 let found=0;
 for(let j=0;j<(pos?K:D-K+1);j++){
  const fake=pos?pad(found,K-1,D):pad(0,K,D,found);
  const i=pos?descend(policy,fake,D,K):descend(fake,policy,D,K);
  ok(((Y>>i)&1)===+pos&&!((found>>i)&1));found|=1<<i;counts.extracted++;
 }
 let cap=0;
 for(let Z=0;Z<(1<<D);Z++){
  if(pos?pop(Z)===K-1:pop(Z)===K){const i=pos?descend(policy,Z,D,K):descend(Z,policy,D,K);ok(((Y>>i)&1)===+pos);counts.pairs++}
  if(pos?((Z&policy)===policy):((Z&policy)===Z))cap++;
 }
 ok(cap===2**(pos?D-K:K-1));counts.capacity++;
}
return counts
}
console.log(JSON.stringify(binaryCheck()));
