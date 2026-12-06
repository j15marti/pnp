// M49-LBR finite checks. node this-file.js
const assert=require('node:assert/strict');
const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
const parity=x=>pop(x)&1;
const outer=(u,v,n)=>{let q=0;for(let i=0;i<n;i++)if(u>>i&1)q|=v<<(i*n);return q};
const span=rows=>{let s=new Set([0]);for(const a of rows)for(const b of [...s])s.add(a^b);return [...s]};
const dist=(q,S)=>Math.min(...S.map(s=>pop(q^s)));
let checks={sat:0,leaf:0,triangle:0,uniform:0,majority:0};
for(let n=1;n<=3;n++){
 const N=n*n;
 for(let M=0;M<1<<N;M++)for(let u=0;u<1<<n;u++)for(let v=0;v<1<<n;v++){
  let z=0;for(let i=0;i<n;i++)z|=parity((M>>(i*n))&v)<<i;
  // Exhaust all z to check existence in the affine pinned game.
  let count=[0,0];for(let zz=0;zz<1<<n;zz++)if(zz===z)count[parity(zz&u)]++;
  assert.equal(count[parity(M&outer(u,v,n))],1);assert.equal(count[1-parity(M&outer(u,v,n))],0);checks.sat++;
 }
}
const n=2,N=4;
const spaces=new Map();
for(let a=0;a<16;a++)for(let b=0;b<16;b++){let S=span([a,b]).sort((a,b)=>a-b);spaces.set(S.join(','),S)}
for(const S of spaces.values())for(let u=0;u<4;u++)for(let v=0;v<4;v++){
 const q=outer(u,v,n);let best=N+1;
 for(let mask=0;mask<16;mask++){
  let ok=true;
  for(let delta=0;delta<16;delta++)if(!(delta&mask)&&S.every(s=>!parity(s&delta))&&parity(q&delta)){ok=false;break}
  if(ok)best=Math.min(best,pop(mask));checks.leaf++;
 }
 assert.equal(best,dist(q,S));
 for(let z=0;z<16;z++){assert(dist(q^z,S)<=dist(q,S)+dist(z,S));checks.triangle++}
}
for(let n=1;n<=4;n++)for(let a=0;a<1<<n;a++)for(let w=0;w<1<<n;w++)for(let v=0;v<1<<n;v++){assert.equal(outer(a,v,n),outer(w,v,n)^outer(w^a,v,n));checks.uniform++}
for(let n=2;n<=3;n++)for(let k=1;k<=n;k++){
 const g=Math.floor(n/k),d=k*n;
 for(let Z=0;Z<1<<d;Z++){
  let R=0;for(let j=0;j<k;j++)for(let i=0;i<g;i++)R|=((Z>>(j*n))&((1<<n)-1))<<((j*g+i)*n);
  for(let C=0;C<1<<(n*n);C++){
   let maj=0;for(let j=0;j<k;j++)for(let b=0;b<n;b++){let ones=0;for(let i=0;i<g;i++)ones+=C>>((j*g+i)*n+b)&1;if(2*ones>g)maj|=1<<(j*n+b)}
   assert(g*pop(Z^maj)<=2*pop(R^C));checks.majority++;
  }
 }
}
console.log(checks);