// M49-BLP finite controls. No asymptotic hardness claims.
"use strict";
const assert = (p)=>{if(!p)throw Error("failed")};
let checks=0, exact=0, robust=0;
function test(f,U,make){
  // 2 query bits total? q in {0,1}, b in {0,1}; 4 branches.
  let vals=[], epost=0, labels=[];
  for(let j=0;j<4;j++){
    const v=+(f[j>>1]===(j&1));
    const {a,mins,leaves}=make(j,v);
    const vs=leaves.map(p=>Math.min(...p));
    assert(Math.max(...vs)===v);checks++;
    const im=mins[0]>=mins[1]?0:1;
    const e1=Math.max(0,a-Math.max(...mins));
    const e2=Math.max(0,mins[im]-Math.min(...leaves[im]));
    const E=e1+e2;
    assert(Math.max(0,a-v)<=E+1e-12);checks++;
    vals.push(a);epost+=E/4;labels.push(v);
  }
  const epre=Math.max(0,U.root-(U.left+U.right)/2)
     +(Math.max(0,U.left-(vals[0]+vals[1])/2)+Math.max(0,U.right-(vals[2]+vals[3])/2))/2;
  const delta=Math.max(0,0.5-U.root);
  const l1=vals.reduce((s,x,j)=>s+Math.abs(x-labels[j]),0)/4;
  let err=0;
  for(let q=0;q<2;q++){const pred=+(vals[2*q+1]>vals[2*q]);err+=+(pred!==f[q])/2}
  assert(l1<=delta+epre+2*epost+1e-12);checks++;
  assert(err<=2*l1+1e-12);checks++;
  if(epre===0&&epost===0){
    let cov=0;
    for(let q=0;q<2;q++){
      for(let b=0;b<2;b++)if(vals[2*q+b]>0)assert(b===f[q]);
      cov+=+(vals[2*q+f[q]]>0)/2;
    }
    assert(cov>=1-2*delta-1e-12);exact++;
  }
  robust++;
}
for(let mask=0;mask<4;mask++)for(let z=0;z<3**7;z++){
  let k=z;const x=Array.from({length:7},()=>{let v=k%3/2;k=Math.floor(k/3);return v});
  test([mask&1,mask>>1],{root:x[0],left:x[1],right:x[2]},(j,v)=>({a:x[3+j],mins:[v,v],leaves:[[v,v],[v,v]]}));
}
let seed=123456789;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
const rv=()=> (rand()>>>24)%5/4;
for(let i=0;i<20000;i++){
  const f=[(rand()>>>24)&1,(rand()>>>24)&1];
  test(f,{root:rv(),left:rv(),right:rv()},(j,v)=>{
    const leaves=v?[[1,1],[0,1]]:[[0,1],[1,0]];
    return {a:rv(),mins:[rv(),rv()],leaves};
  });
}
for(let n=2;n<=1000;n++){
  // Chain with one bad local inequality and all-zero terminal.
  const U=Array(n).fill(1).concat(0);
  let E=0,c=0;
  for(let i=0;i<n;i++){const e=Math.max(0,U[i]-U[i+1]);E+=e;c+=+(e>0)}
  assert(E===1&&c===1&&U[0]===1);checks++;
}
console.log(JSON.stringify({checks,exactCases:exact,robustCases:robust,failures:0}));