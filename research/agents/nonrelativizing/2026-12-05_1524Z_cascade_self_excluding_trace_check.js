// M49-SET finite controls. Run: node cascade_self_excluding_trace_check.js
"use strict";
const assert=require("node:assert/strict");
let checks=0, paths=0, partitions=0, candidateCases=0, ledgerCases=0;
function eq(a,b){assert.equal(a,b);checks++;}
function ok(a){assert.ok(a);checks++;}
for(let t=0;t<2;t++)for(let actual=0;actual<2;actual++)for(let proposed=0;proposed<2;proposed++){
  if(actual && !t) continue; // sound output-one certificate
  if(t!==1-proposed) continue; // actual diagonal output
  eq(proposed!==actual,!(t===1 && actual===0));
  if(proposed===actual){eq(t,1);eq(actual,0);}
  candidateCases++;
}
// Exhaustive local tableau soundness and candidate-portfolio subsets, H=3.
for(let code=0;code<64;code++)for(let x=0;x<2;x++){
  let tr=[x];
  for(let i=0;i<3;i++)tr.push((code>>(2*i+tr[i]))&1);
  let valid=0;
  for(let w=0;w<16;w++){
    let a=Array.from({length:4},(_,i)=>(w>>i)&1);
    const good=a[0]===x&&[0,1,2].every(i=>a[i+1]===((code>>(2*i+a[i]))&1));
    eq(good,a.every((v,i)=>v===tr[i]));
    if(good)valid++;
    // Arbitrary bounded portfolio indexed by subset of candidate histories.
    for(let mask of [0,1,3,7,15,255,65535]){
      const admitted=good&&a[3]===1&&((mask>>w)&1)===1;
      if(admitted)eq(tr[3],1);
    }
  }
  eq(valid,1);paths++;
}
let seed=0x9e3779b9;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
for(let trial=0;trial<1000;trial++){
  let H=2+rand(11), cells=1+rand(9);
  let table=Array.from({length:H},()=>Array.from({length:cells},()=>rand(2)));
  let cuts=[0];for(let i=1;i<H;i++)if(rand(3)===0)cuts.push(i);cuts.push(H);
  let packets=cuts.slice(0,-1).map((a,k)=>table.slice(a,cuts[k+1]));
  for(let i=0;i<H;i++)for(let j=0;j<cells;j++){
    let sel=packets.map((_,k)=>+(cuts[k]<=i&&i<cuts[k+1]));
    eq(sel.reduce((a,b)=>a+b,0),1);
    let result=0;for(let k=0;k<packets.length;k++)if(sel[k])result^=packets[k][i-cuts[k]][j];
    eq(result,table[i][j]);
  }
  partitions++;
}
// Check weighted transfer incidence and positive-part summation. Not a physical CM benchmark.
for(let trial=0;trial<2000;trial++){
  let n=1+rand(8), m=1+rand(8), widths=Array.from({length:m},()=>1+rand(12));
  let uses=Array.from({length:n},()=>widths.map(()=>rand(2)));
  let S=Array.from({length:n},()=>rand(30)), h=Array.from({length:n},()=>rand(8)), g=Array.from({length:n},()=>rand(8));
  let L=rand(6), floor=rand(40);
  let Q=uses.map(row=>row.reduce((sum,v,e)=>sum+v*widths[e],0));
  let multiplicity=widths.map((_,e)=>uses.reduce((sum,row)=>sum+row[e],0));
  eq(Q.reduce((a,b)=>a+b,0),widths.reduce((s,w,e)=>s+w*multiplicity[e],0));
  if(S.every((v,i)=>v+h[i]+g[i]+L+Q[i]>=floor)){
    ok(S.reduce((a,b)=>a+b,0)+Q.reduce((a,b)=>a+b,0)>=S.reduce((a,_,i)=>a+Math.max(0,floor-h[i]-g[i]-L),0));
    ledgerCases++;
  }
}
console.log(JSON.stringify({checks,paths,partitions,candidateCases,ledgerCases,failures:0}));
