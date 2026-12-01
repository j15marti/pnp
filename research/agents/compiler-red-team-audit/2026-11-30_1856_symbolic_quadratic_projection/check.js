function runAudit(){
 const parity=x=>{let p=0;while(x){x&=x-1;p^=1}return p};
 const toggle=(s,x)=>{if(s.has(x))s.delete(x);else s.add(x)};
 const evalP=(p,x)=>{let y=0;for(const m of p)if((m&x)===m)y^=1;return y};
 const xor=(a,b)=>{const s=new Set(a);for(const m of b)toggle(s,m);return s};
 const product=(a,b)=>{const s=new Set();for(const x of a)for(const y of b)toggle(s,x|y);return s};
 function symbolic(p,h,u){
  const hm=(1<<h)-1,um=((1<<(h+u))-1)^hm;
  let f=new Set(p),pairs=0;
  while(true){
   let term=[...f].find(m=>(m&um)===m && m && (m&(m-1)) && !((m&(m-1))&((m&(m-1))-1)));
   if(term===undefined)break;
   const x=term&-term,y=term^x,L=new Set(),M=new Set(),R=new Set();
   for(const m of f){if(m===term)continue;if(m&x)toggle(L,m^x);else if(m&y)toggle(M,m^y);else toggle(R,m)}
   f=xor(R,product(L,M));pairs++;
  }
  let R=new Set(),guards=Array.from({length:u},()=>new Set());
  for(const m of f){let z=m&um;if(!z)toggle(R,m);else{if(z&(z-1))throw Error("uneliminated pair");toggle(guards[Math.log2(z)-h],m^z)}}
  // Every eliminated pair contributes 2; every remaining variable contributes 2
  // provided its linear coefficient vanishes. Empty guards for removed pairs are harmless.
  return {R,guards,amplitude:2**(u-pairs)};
 }
 function terms(q,h,u){let arr=[];for(let l=0;l<1<<q.length;l++){let p=new Set();for(let j=0;j<q.length;j++)if(l&(1<<j))p=xor(p,q[j]);arr.push(symbolic(p,h,u))}return arr}
 function projectedCount(ts,v,d){let count=0;for(const t of ts)if(t.guards.every(g=>evalP(g,v)===0))count+=t.amplitude*(evalP(t.R,v)?-1:1);if(count%(2**d))throw Error("nonintegral count");return count/(2**d)}
 let state=20261130;
 function rand(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)}
 let systems=0,histories=0,referenceWords=0,termsCompiled=0,winningHistories=0,losingHistories=0,universalHistories=0;
 for(let it=0;it<1000;it++){
  const h=1+rand(5),u=1+rand(5),d=1+rand(4),n=h+u;
  const mon=[0];for(let i=0;i<n;i++){mon.push(1<<i);for(let j=i+1;j<n;j++)mon.push((1<<i)|(1<<j))}
  const q=Array.from({length:d},()=>new Set(mon.filter(()=>rand(4)===0)));
  const ts=terms(q,h,u);systems++;termsCompiled+=ts.length;
  for(let v=0;v<1<<h;v++){let ref=0;for(let z=0;z<1<<u;z++){referenceWords++;if(q.every(p=>evalP(p,v|(z<<h))===0))ref++}let got=projectedCount(ts,v,d);histories++;if(got!==ref)throw Error(`count discrepancy ${it} ${v} ${got} ${ref}`);if(got>0)winningHistories++;else losingHistories++;if(got==2**u)universalHistories++}
 }
 let obstructionCases=0,obstructionHistoryChecks=0,lowDegreePolys=0;
 for(let h=3;h<=7;h++){
  let q=[new Set([0,...Array.from({length:h},(_,i)=>(1<<i)|(1<<(h+i)))])],ts=terms(q,h,h);
  for(let v=0;v<1<<h;v++){let got=projectedCount(ts,v,1);if(got!==(v?2**(h-1):0))throw Error("OR projection");obstructionHistoryChecks++}obstructionCases++;
 }
 const mon=[0,1,2,4,3,5,6];for(let k=0;k<128;k++){const p=new Set(mon.filter((m,i)=>k&(1<<i)));let accepts=true;for(let v=1;v<8;v++)if(evalP(p,v))accepts=false;if(accepts&&evalP(p,0))throw Error("unexpected quadratic separator");lowDegreePolys++}
 return {systems,histories,referenceWords,termsCompiled,winningHistories,losingHistories,universalHistories,obstructionCases,obstructionHistoryChecks,lowDegreePolys,discrepancies:0,seed:20261130}
}
console.log(JSON.stringify(runAudit(), null, 2));
