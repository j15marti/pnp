// M49-SDRK finite exact integer checks, Node.js (no dependencies).
const assert=require('node:assert/strict');
let checks=0, compressed=0;
function ck(b){assert(b);checks++}
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nz=a=>a.some(x=>x!==0);
const cols=M=>M[0].map((_,j)=>M.map(r=>r[j]));
function rank(M){const C=cols(M), a=C.find(nz);if(!a)return 0;const b=C.find(c=>nz(cross(a,c)));if(!b)return 1;return C.some(c=>dot(cross(a,b),c)!==0)?3:2}
function eliminate(M,w){
 const C=cols(M);let a=w.slice();
 while(true){let ids=a.map((v,i)=>v>0?i:-1).filter(i=>i>=0),z=[0,0,0];
  if(ids.length===3){
   let v=C.find(nz);if(!v)throw Error('zero');
   let q=C.find(c=>nz(cross(v,c)));
   if(q){z=cross(v,q);if(C.some(c=>dot(z,c)!==0))break;}
   else {let i=v.findIndex(x=>x!==0),j=(i+1)%3;z[i]=v[j];z[j]=-v[i];}
  }else if(ids.length===2){const [i,j]=ids;let c=C.find(c=>c[i]||c[j]);if(!c){z[i]=1;}else{z[i]=c[j];z[j]=-c[i];}if(C.some(c=>dot(z,c)!==0))break;}
  else break;
  if(!z.some(x=>x>0))z=z.map(x=>-x);
  let k=-1;for(let i of ids)if(z[i]>0&&(k<0||a[i]*z[k]<a[k]*z[i]))k=i;
  ck(k>=0);ck(C.every(c=>dot(z,c)===0));
  const old=a.slice();a=a.map((v,i)=>v*z[k]-old[k]*z[i]);
  ck(a.every(v=>v>=0));ck(a[k]===0);ck(C.every(c=>dot(a,c)===z[k]*dot(old,c)));
 }
 return a;
}
for(let mask=0;mask<3**9;mask++){
 let z=mask,M=Array.from({length:3},()=>Array.from({length:3},()=>{let x=z%3-1;z=Math.floor(z/3);return x;}));
 const r=rank(M),C=cols(M);
 for(let a=1;a<=3;a++)for(let b=1;b<=3;b++)for(let c=1;c<=3;c++){
  const w=[a,b,c];if(!C.every(v=>dot(v,w)>0))continue;
  const out=eliminate(M,w);ck(out.filter(x=>x>0).length<=r);ck(C.every(v=>dot(v,out)>0));compressed++;
 }
}
// Diagonal game, exact support threshold 2/3, and sign-rank-3 witness.
for(let m=4;m<=512;m*=2){
 for(let t=1;t<=m;t++){ck((12*(t-1)>=2*(m+4*(t-1)))===(t>=1+m/2));}
 for(let i=0;i<m;i++)for(let j=0;j<m;j++)ck((2*(i-j)**2-1>0)===(i!==j));
}
// Rank-one PP no-tie padding: exact counts and strict-majority sign.
for(let k=1;k<=14;k++){let M=2**k;for(let c=0;c<=M;c++){let w=2*c+M-1;ck(w>=0&&w<=4*M);ck(w!==2*M);ck((w>2*M)===(c>M/2));}}
console.log(JSON.stringify({checks,compressed,matrices:3**9}));
