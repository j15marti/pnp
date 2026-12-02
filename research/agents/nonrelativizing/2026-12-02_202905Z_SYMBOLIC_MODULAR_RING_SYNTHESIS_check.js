// MRS-1 reproducible test, Node.js, no dependencies.
const assert = require('node:assert/strict');
function primes(n) {
  const ps=[];
  for(let p=2;ps.length<n;p++){
    if(ps.every(q=>q*q>p||p%q!==0)) ps.push(p);
  }
  return ps;
}
function mul(x,y,q){
  let z=0n;
  for(let i=0;i<q;i++) if((x>>BigInt(i))&1n)
    for(let j=0;j<q;j++) if((y>>BigInt(j))&1n)
      z^=1n<<BigInt((i+j)%q);
  return z;
}
function ring(terms,A,q,prefix=[]){
  const x=Array.from({length:A},(_,i)=>i<prefix.length?BigInt(prefix[i]):1n<<((1n<<BigInt(i))%BigInt(q)));
  let out=0n;
  for(const mask of terms){
    let v=1n;
    for(let i=0;i<A;i++) if(mask&(1<<i)) v=mul(v,x[i],q);
    out^=v;
  }
  return out;
}
function boolean(terms,b){return terms.reduce((v,m)=>v^Number((m&b)===m),0);}
function check(terms,A,s){
  const ps=primes(1+A*(s-1));
  const good=ps.find(q=>ring(terms,A,q)!==0n);
  const actual=Array.from({length:2**A},(_,b)=>boolean(terms,b)).some(Boolean);
  assert.equal(good!==undefined,actual);
  if(good===undefined)return 0;
  const prefix=[];
  for(let i=0;i<A;i++){
    const b=ring(terms,A,good,[...prefix,0])!==0n?0:1;
    prefix.push(b);
    assert.notEqual(ring(terms,A,good,prefix),0n);
  }
  assert.equal(boolean(terms,prefix.reduce((x,b,i)=>x+(b<<i),0)),1);
  return 1;
}
let rows=0,witnesses=0;
for(let A=0;A<=4;A++){
  for(let p=0;p<2**(2**A);p++){
    const terms=Array.from({length:2**A},(_,i)=>i).filter(i=>p&(1<<i));
    if(A===4&&terms.length>3)continue;
    rows++;witnesses+=check(terms,A,Math.max(1,terms.length));
  }
}
// Collision example: x^0+x^2 disappears modulo x^2-1 but not all moduli.
assert.equal(ring([0,2],2,2),0n);
assert.notEqual(ring([0,2],2,3),0n);
// Nonmultilinear counterexample a^2+a: zero on Boolean domain, nonzero in q=3.
assert.equal(mul(2n,2n,3)^2n,6n);
assert.equal((0^0),(1^1));
console.log(JSON.stringify({rows,witnesses,zeroRows:rows-witnesses,discrepancies:0}));
