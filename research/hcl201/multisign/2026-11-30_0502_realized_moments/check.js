// Standalone node checker: exact local truth tables and direct boundary-word sum.
const assert=require('node:assert/strict');
function S(l,a,b,c){return [[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];}
function packet(t){let b=t?-2:2;return [[-1,b,-3],[1,-b,-3],...S([3,4,4],5,6,7),...S([3,-4,-4],8,9,10)];}
function E(F,w){return F.reduce((z,C)=>z+Number(C.every(l=>((w>>(Math.abs(l)-1)&1)^Number(l<0))===0)),0);}
function hist(t,a,b,pin){let H=Array(13).fill(0n);for(let u=0;u<256;u++){if(pin!==undefined&&(u&1)!==pin)continue;H[E(packet(t),a+2*b+4*u)]++;}return H;}
function conv(a,b){let c=Array(a.length+b.length-1).fill(0n);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)c[i+j]+=a[i]*b[j];return c;}
function plus(a,b,s=1n){return Array.from({length:Math.max(a.length,b.length)},(_,i)=>(a[i]||0n)+s*(b[i]||0n));}
function pow(a,n){let b=[1n];for(let i=0;i<n;i++)b=conv(b,a);return b;}
function choose(n,k){if(k>n)return 0n;let v=1n;for(let i=1;i<=k;i++)v=v*BigInt(n-i+1)/BigInt(i);return v;}
function mom(a,k){return a.reduce((v,x,i)=>v+x*choose(i,k),0n);}
let A=hist(0,0,0),B=hist(0,0,1),checks=0,guardChecks=0;
assert.deepEqual(A.slice(0,4),[24n,144n,88n,0n]);assert.deepEqual(B.slice(0,4),[0n,88n,144n,24n]);
for(let L=2;L<=8;L++){for(let g of [undefined,0,1]){let a=hist(0,0,0,g),b=hist(0,0,1,g);let Z=[];
for(let t=0;t<2;t++){let p=[];for(let w=0;w<(1<<L);w++){let v=[1n];for(let i=0;i<L;i++){let x=w>>i&1,y=w>>((i+1)%L)&1;v=conv(v,hist(t&&i===L-1,x,y,g));}p=plus(p,v);}let z=plus(pow(plus(a,b),L),pow(plus(a,b,-1n),L),t?-1n:1n);assert.deepEqual(p,z);Z.push(z);checks++;}
for(let j=0;j<L;j++){assert.equal(mom(Z[0],j),mom(Z[1],j));guardChecks++;}
if(g===undefined){assert.equal(Z[0][0],2n*24n**BigInt(L));assert.equal(Z[1][0],0n);assert.equal(Z[1][1],176n*BigInt(L)*24n**BigInt(L-1));}
}}console.log({checks,guardChecks});
