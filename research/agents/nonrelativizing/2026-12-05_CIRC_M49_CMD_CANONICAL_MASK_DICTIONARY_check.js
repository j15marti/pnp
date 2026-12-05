'use strict';
const assert=(x,m)=>{if(!x)throw Error(m)};
const polys=[0,3,7,11,19,37,67];
function field(h){
 const q=2**h,poly=polys[h];
 function mul(a,b){let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&q)a^=poly}return z}
 function tr(a){let z=0;for(let i=0;i<h;i++){z^=a;a=mul(a,a)}assert(z===0||z===1,'trace');return z}
 function pow(a,j){let z=1;while(j-- >0)z=mul(z,a);return z}
 for(let a=1;a<q;a++)assert(Array.from({length:q-1},(_,i)=>i+1).some(b=>mul(a,b)===1),'field');
 return {h,q,mul,tr,pow,theta:h===1?1:2};
}
function mask(F,t,l){
 let z=0n;for(let x=0;x<2**t.length;x++){let a=l;for(let j=0;j<t.length;j++)a=F.mul(a,(x>>j)&1?t[j]:1^t[j]);if(F.tr(a))z|=1n<<BigInt(x)}return z;
}
function parity(x){let z=0;while(x){z^=1;x&=x-1n}return z}
function dict4(m){let F=field(2),S=new Set([0]);for(let a=0;a<4**m;a++){let t=Array.from({length:m},(_,j)=>(a>>(2*j))&3);for(let l=1;l<4;l++)S.add(Number(mask(F,t,l)))}return S}
function sums(S,k){let T=new Set([0]);for(let i=0;i<k;i++){let U=new Set;for(let a of T)for(let b of S)U.add(a^b);T=U}return T}
function covers(C,S,D){let T=new Set;for(let a of C)for(let b of S)T.add(a^b);return T.size===2**D}
let checks={dictionary:0,sumsets:0,linear2:0,linear3:0,quotient:0,cache:0,diagonal:0,block:0};
for(let m=0;m<=4;m++){
 let D=2**m,S=dict4(m);
 assert(S.size===1+(3*D*D-(2*m+1)*D)/2,'GF4 dictionary');checks.dictionary++;
 let expected=[[1,2],[1,4],[1,15,16],[1,69,255,256],[1,313,22005,65535]][m];
 for(let k=0;k<expected.length;k++){let T=sums(S,k);assert(T.size===expected[k],'sumset size');if(T.size===2**D-1)assert(!T.has(2**D-1),'missing all ones');checks.sumsets++}
}
let S=dict4(3);for(let a=1;a<256;a++)for(let b=a+1;b<256;b++)if((a^b)>b){assert(!covers([0,a,b,a^b],S,8),'dimension 2 obstruction');checks.linear2++}
assert(covers([0,1,14,15,114,115,124,125],S,8),'dimension 3 cover');checks.linear3++;
let rng=123456789;function rnd(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng}
function randBits(D){let x=0n;for(let j=0;j<D;j+=32)x|=BigInt(rnd())<<BigInt(j);return x&((1n<<BigInt(D))-1n)}
function monMask(m,s){let z=0n;for(let x=0;x<2**m;x++)if((x&s)===s)z|=1n<<BigInt(x);return z}
function quotient(F,m){
 let h=F.h,r=Math.ceil(Math.log2(h)),D=2**m;
 assert(r<=m,'aux');
 let rows=[];for(let e=0;e<h-1;e++)rows.push(monMask(m,e));
 for(let j=r;j<m;j++)for(let e=0;e<h;e++)rows.push(monMask(m,e|(1<<j)));
 function L(H){return rows.reduce((z,row,i)=>z|(BigInt(parity(H&row))<<BigInt(i)),0n)}
 function residual(y){
  let a=Number(y&((1n<<BigInt(h-1))-1n)),l=0;
  for(let u=1;u<F.q;u++){let z=0;for(let e=0;e<h-1;e++)z|=F.tr(F.mul(u,F.pow(F.theta,e)))<<e;if(z===a){l=u;break}}
  assert(l!==0,'nonzero lambda');let t=Array.from({length:r},(_,j)=>F.pow(F.theta,2**j));
  for(let j=r;j<m;j++){let target=Number((y>>BigInt(h-1+(j-r)*h))&BigInt(F.q-1)),v=-1;
   for(let u=0;u<F.q;u++){let z=0;for(let e=0;e<h;e++)z|=F.tr(F.mul(F.mul(l,u),F.pow(F.theta,e)))<<e;if(z===target){v=u;break}}
   assert(v>=0,'trace pairing');t.push(v)}
  return mask(F,t,l);
 }
 // RREF rows, systematic kernel basis
 let rr=rows.slice(),piv=[];for(let j=0;j<D;j++){let b=1n<<BigInt(j),i=rr.findIndex((x,i)=>i>=piv.length&&(x&b));if(i<0)continue;let s=piv.length;[rr[i],rr[s]]=[rr[s],rr[i]];for(let k=0;k<rr.length;k++)if(k!==s&&(rr[k]&b))rr[k]^=rr[s];piv.push(j)}
 assert(piv.length===rows.length,'quotient rank');
 let basis=[];for(let j=0;j<D;j++)if(!piv.includes(j)){let z=1n<<BigInt(j);for(let i=0;i<piv.length;i++)if(rr[i]&(1n<<BigInt(j)))z|=1n<<BigInt(piv[i]);assert(L(z)===0n,'kernel');basis.push([j,z])}
 return {L,residual,basis,d:rows.length};
}
for(let h=1;h<=6;h++){let F=field(h),r=Math.ceil(Math.log2(h));for(let m=r;m<=Math.min(7,r+4);m++){let D=2**m,Q=quotient(F,m);assert(Q.d===h*(m-r)+h-1,'dimension');let n=Q.d<=6?2**Q.d:64;for(let j=0;j<n;j++){let y=Q.d<=6?BigInt(j):randBits(Q.d);assert(Q.L(Q.residual(y))===y,'quotient surjectivity');checks.quotient++}
 for(let j=0;j<16;j++){let H=randBits(D),X=randBits(D),a=Q.residual(Q.L(H)),C=H^a;let z=parity(a&X);for(let [i,b] of Q.basis)if(C&(1n<<BigInt(i)))z^=parity(b&X);assert(z===parity(H&X),'cached answer');checks.cache++}
}}
for(let m=0;m<=5;m++){let F=field(m+1),t=Array(m).fill(F.theta);for(let j=0;j<100;j++){let X=randBits(2**m),z=0;for(let x=0;x<2**m;x++)if(X&(1n<<BigInt(x))){let a=1;for(let i=0;i<m;i++)a=F.mul(a,(x>>i)&1?t[i]:1^t[i]);z^=a}assert(((z>>m)&1)===parity(X),'top coefficient');checks.diagonal++}}
for(let m=3;m<=6;m++)for(let k=1;k<=4;k++){let b=Math.ceil(Math.log2(k)),l=m-b;if(l<1)continue;let F=field(2),Q=quotient(F,l),B=2**l,D=2**m;for(let j=0;j<16;j++){let H=randBits(D),X=randBits(D),ans=0;for(let i=0;i<2**b;i++){let shift=BigInt(i*B),HH=(H>>shift)&((1n<<BigInt(B))-1n),XX=(X>>shift)&((1n<<BigInt(B))-1n);if(i<k){let a=Q.residual(Q.L(HH)),C=HH^a;ans^=parity(a&XX);for(let [p,z] of Q.basis)if(C&(1n<<BigInt(p)))ans^=parity(z&XX)}else ans^=parity(HH&XX)}assert(ans===parity(H&X),'block cover');checks.block++}}
console.log(JSON.stringify(checks));
