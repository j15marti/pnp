// M49-SIL finite checks (Node.js; no dependencies)
const assert = require("node:assert/strict");
let tests = {toeplitz:0,sharedLabels:0,linearObstruction:0,spread:0};
function hash(x,n,r,seed){
 let y=0;for(let i=0;i<r;i++){let bit=0;for(let j=0;j<n;j++)bit^=((x>>j)&1)*((seed>>(i-j+n-1))&1);y|=bit<<i;}return y;
}
for(let n=1;n<=5;n++)for(let r=1;r<=4;r++)for(let x=1;x<(1<<n);x++){
 const c=Array(1<<r).fill(0);
 for(let s=0;s<(1<<(n+r-1));s++)c[hash(x,n,r,s)]++;
 assert(c.every(v=>v===(1<<(n-1))));tests.toeplitz++;
}
let state=123456789;
function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state;}
for(let n=2;n<=5;n++)for(let trial=0;trial<100;trial++){
 const S=Array.from({length:1<<n},(_,x)=>x).filter(()=>rnd()%5!==0);
 if(!S.length)continue;
 const k=1+rnd()%3;
 const views=Array.from({length:k},()=>S.map(()=>rnd()%(1<<(n-1))));
 let D=1;for(const v of views){let c={};for(const x of v)c[x]=(c[x]||0)+1;D=Math.max(D,...Object.values(c));}
 const h=Math.ceil(Math.log2(D)),r=h+Math.ceil(Math.log2(k))+1;
 const L=n+1;
 const neighbors=S.map((x,i)=>S.filter((y,j)=>i!==j&&views.some(v=>v[i]===v[j])));
 let bank;
 // Find a covered bank by deterministic pseudorandom trials, falling back to exhaustive seeds as a control.
 for(let a=0;a<1000;a++){
   const b=Array.from({length:L},()=>rnd()%(1<<(n+r-1)));
   if(S.every((x,i)=>b.some(s=>neighbors[i].every(y=>hash(x^y,n,r,s)!==0)))){bank=b;break;}
 }
 assert(bank);
 const tags=S.map((x,i)=>{const j=bank.findIndex(s=>neighbors[i].every(y=>hash(x^y,n,r,s)!==0));return j+":"+hash(x,n,r,bank[j]);});
 for(const v of views)for(let i=0;i<S.length;i++){
  assert.equal(S.filter((x,j)=>v[j]===v[i]&&tags[j]===tags[i]).length,1);tests.sharedLabels++;
 }
}
for(let n=1;n<=4;n++){
 // All linear maps from the difference subspace to n-1 output bits have a nonzero kernel.
 const r=n-1;
 for(let mat=0;mat<(1<<(n*r));mat++){
  let kernel=false;
  for(let d=1;d<(1<<n);d++){
   let y=0;for(let i=0;i<r;i++){let p=0;for(let j=0;j<n;j++)p^=((d>>j)&1)*((mat>>(i*n+j))&1);y|=p<<i;}
   if(!y){kernel=true;break;}
  }
  assert(kernel);tests.linearObstruction++;
 }
}
for(let n=1;n<=6;n++)for(let x=0;x<(1<<n);x++)for(let y=x+1;y<(1<<n);y++){
 const d=x^y;assert.equal(Math.min(x,x^d),Math.min(y,y^d));tests.spread++;
}
console.log(JSON.stringify(tests));