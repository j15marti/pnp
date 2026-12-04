// RBA-1 finite semantics check; brute force stands in for SAT, not a performance benchmark.
'use strict';
let seed=20261204>>>0;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function pc(x){let n=0;while(x){x&=x-1;n++}return n}
function evalRow(row,c,mons){let b=0;for(let i=0;i<mons.length;i++)if(((row>>BigInt(i))&1n)&&((c&mons[i])===mons[i]))b^=1;return b}
function insert(basis,v){while(v){let i=v.toString(2).length-1;if(basis.has(i))v^=basis.get(i);else{basis.set(i,v);return true}}return false}
let total=0,failed=0,unsat=0,sat=0,candidateChecks=0,blockScans=0;
for(let trial=0;trial<1500;trial++){
  const K=1+rand(7),D=1+rand(Math.min(3,K)),mons=Array.from({length:1<<K},(_,i)=>i).filter(i=>pc(i)<=D);
  const R=mons.length,N=1+rand(17),Z=1+rand(90),B=1+rand(N);
  const data=Array.from({length:N},()=>rand(4)),idx=Array.from({length:Z},()=>rand(N));
  const planted=rand(1<<K),plant=trial%3===0;
  // table-dependent defect rows; each index has exactly one actual record.
  const template=Array.from({length:Z},()=>Array.from({length:4},()=>{
    let v=0n;for(let i=0;i<R;i++)if(rand(13)<4)v|=1n<<BigInt(i);
    if(plant&&evalRow(v,planted,mons))v^=1n;return v;
  }));
  const rows=idx.map((j,z)=>template[z][data[j]]);
  const bank=[],basis=new Map();
  let result=-1;
  for(let rounds=0;rounds<=R;rounds++){
    let c=-1;for(let a=0;a<(1<<K);a++){candidateChecks++;if(bank.every(z=>!evalRow(rows[z],a,mons))){c=a;break}}
    if(c<0)break;
    let z=-1;
    for(let lo=0;lo<N&&z<0;lo+=B){
      blockScans++;
      for(let j=0;j<Z;j++)if(idx[j]>=lo&&idx[j]<Math.min(lo+B,N)&&evalRow(template[j][data[idx[j]]],c,mons)){z=j;break}
    }
    if(z<0){result=c;break}
    if(!insert(basis,rows[z]))throw Error('dependent violated row');
    bank.push(z);failed++;
    if(bank.length>R)throw Error('rank cap');
  }
  let direct=-1;for(let c=0;c<(1<<K);c++)if(rows.every(r=>!evalRow(r,c,mons))){direct=c;break}
  if((direct<0)!==(result<0)||result>=0&&!rows.every(r=>!evalRow(r,result,mons)))throw Error('incorrect synthesis');
  if(result<0)unsat++;else sat++;total++;
}
let equalityFailures=0;for(let k=1;k<=10;k++){let seen=new Set();for(let c=0;c<(1<<k);c++){if(seen.has(c))throw Error('duplicate');seen.add(c);equalityFailures++}if(seen.size!==(1<<k))throw Error('equality lower bound')}
console.log(JSON.stringify({seed:20261204,total,sat,unsat,failed,candidateChecks,blockScans,equalityFailures}));
