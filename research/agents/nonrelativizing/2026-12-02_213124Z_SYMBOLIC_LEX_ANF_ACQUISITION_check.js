// Node.js: exhaustive check of global lexicographic residual ANF extraction.
const assert=require('node:assert/strict');
function extract(rows,A){
 const n=1<<A, R=rows.map(x=>x.slice()), terms=[];
 while(true){
  let b=0; while(b<n && R.every(row=>row[b]===0)) b++;
  if(b===n) return terms;
  const c=R.map(row=>row[b]);
  terms.push([b,c]);
  for(let u=0;u<R.length;u++) for(let a=0;a<n;a++)
   if((a&b)===b) R[u][a]^=c[u];
 }
}
function mobius(row,A){
 const v=row.slice();
 for(let i=0;i<A;i++) for(let a=0;a<v.length;a++)
  if(a&(1<<i)) v[a]^=v[a^(1<<i)];
 return v;
}
let cases=0, pivots=0, witnesses=0;
for(let A=0;A<=3;A++){
 const n=1<<A;
 for(let table=0;table<2**(2*n);table++){
  const rows=Array.from({length:2},(_,u)=>Array.from({length:n},(_,a)=>(table>>(u*n+a))&1));
  const co=rows.map(row=>mobius(row,A));
  const ts=extract(rows,A);
  const expected=Array.from({length:n},(_,a)=>a).filter(a=>co.some(row=>row[a])).map(a=>[a,co.map(row=>row[a])]);
  assert.deepEqual(ts,expected);
  for(let u=0;u<2;u++){
   const chosen=ts.find(([b,c])=>c[u]);
   assert.equal(rows[u][chosen?chosen[0]:0],Number(rows[u].some(Boolean))); witnesses++;
  }
  pivots+=ts.length; cases++;
 }
}
for(let A=1;A<=8;A++){
 const n=1<<A, rows=Array.from({length:n},(_,u)=>Array.from({length:n},(_,a)=>Number((a&u)===u)));
 const ts=extract(rows,A);
 assert.equal(ts.length,n);
 for(let u=0;u<n;u++) assert.equal(ts.filter(([b,c])=>c[u]).length,1);
}
console.log(JSON.stringify({cases,pivots,witnesses,hostileControls:8,discrepancies:0}));