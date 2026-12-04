// Node.js regression: exact adaptive transcript vs lexicographic YES-only validation.
// Finite semantic test, not an asymptotic benchmark.
let seed=20261204;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
let trials=0,bits=0;
for(let t=0;t<1000;t++){
  let k=1+rnd(4),a=1+rnd(2),z=1+rnd(2),A=2**a,Z=2**z;
  let table=Array.from({length:k},(_,i)=>Array.from({length:2**i},()=>Array.from({length:A},()=>Array.from({length:Z},()=>rnd(7)<4))));
  let correct=0;
  for(let i=0;i<k;i++){const yes=table[i][correct].some(row=>row.every(Boolean));correct=2*correct+Number(yes)}
  let max=-1;
  for(let ans=0;ans<2**k;ans++){
    let pref=0,ok=true;
    for(let i=0;i<k;i++){let b=(ans>>(k-1-i))&1;if(b&&!table[i][pref].some(row=>row.every(Boolean)))ok=false;pref=2*pref+b}
    if(ok)max=ans;
  }
  if(max!==correct)throw Error("bad");
  trials++;bits+=k;
}
console.log({trials,bits,discrepancies:0});
