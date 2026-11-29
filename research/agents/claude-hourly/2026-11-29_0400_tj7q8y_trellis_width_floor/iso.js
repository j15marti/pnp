// Exhaustive check of Lemma 4 (torus balanced-cut isoperimetry |C| >= m/2) for m=3,4
// and of Lemma 5 (>= |C|/8 vertex-disjoint alternating unit squares meeting C) on the same sets.
"use strict";
const out={};
function run(m){
  const n=m*m,id=(i,j)=>(((i%m)+m)%m)*m+(((j%m)+m)%m);
  const E=[];for(let i=0;i<m;i++)for(let j=0;j<m;j++){E.push({k:"h",i,j,a:id(i,j),b:id(i,j+1)});E.push({k:"v",i,j,a:id(i,j),b:id(i+1,j)});}
  const sq=[];for(let i=0;i<m;i++)for(let j=0;j<m;j++){
    const V=[id(i,j),id(i,j+1),id(i+1,j+1),id(i+1,j)];
    const Ek=[E.findIndex(e=>e.k==="h"&&e.i===i&&e.j===j),E.findIndex(e=>e.k==="v"&&e.i===i&&e.j===(j+1)%m),
              E.findIndex(e=>e.k==="h"&&e.i===(i+1)%m&&e.j===j),E.findIndex(e=>e.k==="v"&&e.i===i&&e.j===j)];
    if(new Set(V).size===4&&new Set(Ek).size===4)sq.push({V,Ek});}
  const lo=Math.ceil(n/3),hi=Math.floor(2*n/3);
  let minC=Infinity,minRatio=Infinity,sets=0,viol4=0,viol5=0;
  for(let mask=0;mask<(1<<n);mask++){
    let pc=0;for(let v=0;v<n;v++)if((mask>>v)&1)pc++;
    if(pc<lo||pc>hi)continue;sets++;
    const inA=v=>(mask>>v)&1;
    const cross=new Set();E.forEach((e,k)=>{if(inA(e.a)!==inA(e.b))cross.add(k)});
    const C=cross.size;if(C<minC)minC=C;
    if(C<m/2)viol4++;
    const used=new Set();let k=0;
    for(const Q of sq){if(!Q.Ek.some(x=>cross.has(x)))continue;if(Q.V.some(v=>used.has(v)))continue;Q.V.forEach(v=>used.add(v));k++;}
    if(k<C/8)viol5++;
    minRatio=Math.min(minRatio,k/Math.max(1,C));
  }
  return {m,n,balanced_sets_enumerated:sets,min_crossing_edges:minC,theory_floor_m_over_2:m/2,
          lemma4_violations:viol4,lemma5_violations:viol5,min_k_over_C:minRatio,theory_k_over_C:1/8,
          alternating_unit_squares:sq.length};
}
for(const m of [3,4])out["m="+m]=run(m);
require("fs").writeFileSync("iso.json",JSON.stringify(out,null,1)+"\n");
console.log(JSON.stringify(out,null,1));
