// RBA-2 one-pass implication-guided audit. Exhaustive finite semantics, not a SAT runtime benchmark.
'use strict';
let seed=20261204>>>0;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function pc(x){let n=0;while(x){x&=x-1;n++}return n}
function ev(row,c,mons){let b=0;for(let i=0;i<mons.length;i++)if(((row>>BigInt(i))&1n)&&((c&mons[i])===mons[i]))b^=1;return b}
function insert(basis,v){while(v){let i=v.toString(2).length-1;if(basis.has(i))v^=basis.get(i);else{basis.set(i,v);return true}}return false}
let trials=0,positive=0,closed=0,feasible=0,infeasible=0,closedChecks=0,maxRank=0;
for(let tr=0;tr<1600;tr++){
  const K=1+rand(6),D=1+rand(Math.min(3,K)),mons=Array.from({length:1<<K},(_,i)=>i).filter(i=>pc(i)<=D);
  const N=1+rand(21),Z=1+rand(80),B=1+rand(N),data=Array.from({length:N},()=>rand(4)),idx=Array.from({length:Z},()=>rand(N));
  const planted=rand(1<<K),plant=tr%3===0;
  const template=Array.from({length:Z},()=>Array.from({length:4},()=>{
    let v=0n;for(let i=0;i<mons.length;i++)if(rand(13)<4)v|=1n<<BigInt(i);
    if(plant&&ev(v,planted,mons))v^=1n;return v;
  }));
  const rows=idx.map((j,z)=>template[z][data[j]]);
  const all=Array.from({length:1<<K},(_,c)=>c);
  let candidates=all.slice();const basis=new Map(),bank=[];
  for(let lo=0;lo<N;lo+=B){
    let hi=Math.min(lo+B,N);
    while(true){
      let z=-1;
      // Existential query: some c satisfying bank and some z in current block with defect.
      for(let j=0;j<Z;j++)if(idx[j]>=lo&&idx[j]<hi&&candidates.some(c=>ev(rows[j],c,mons))){z=j;break}
      if(z<0){closed++;break}
      if(!insert(basis,rows[z]))throw Error('dependent counterexample');
      bank.push(z);positive++;
      if(bank.length>mons.length)throw Error('rank cap');
      candidates=candidates.filter(c=>!ev(rows[z],c,mons));
    }
    for(const c of candidates)for(let j=0;j<Z;j++)if(idx[j]<hi){closedChecks++;if(ev(rows[j],c,mons))throw Error('closed block violated')}
  }
  const expected=all.filter(c=>rows.every(r=>!ev(r,c,mons)));
  if(JSON.stringify(expected)!==JSON.stringify(candidates))throw Error('wrong feasible set');
  if(candidates.length)feasible++;else infeasible++;
  maxRank=Math.max(maxRank,bank.length);trials++;
}
let equalityAdds=0;for(let k=1;k<=12;k++){
  // Defect [c=z] excludes exactly one candidate, so even implication-guided refinement needs all rows.
  const candidates=new Set(Array.from({length:1<<k},(_,i)=>i));
  for(let z=0;z<(1<<k);z++){if(!candidates.delete(z))throw Error('duplicate');equalityAdds++}
  if(candidates.size)throw Error('equality family not exhausted')
}
console.log(JSON.stringify({seed:20261204,trials,positive,closed,feasible,infeasible,closedChecks,maxRank,equalityAdds}));
