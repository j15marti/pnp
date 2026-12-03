// node rcc_check.js
const assert = require('node:assert/strict');
let colorings=0, cliqueCases=0, hashPairs=0, hashChallenges=0, probePairs=0;
for(let n=2;n<=7;n++) for(let q=1;q<=Math.min(n,3);q++){
  let min=Infinity;
  for(let a=0;a<q**n;a++){
    let x=a, c=Array(q).fill(0);
    for(let i=0;i<n;i++){c[x%q]++;x=Math.floor(x/q)}
    let v=c.reduce((s,k)=>s+k*(k-1)/2,0);
    min=Math.min(min,v);colorings++;
  }
  const k=Math.floor(n/q), r=n%q;
  assert.equal(min,(q-r)*k*(k-1)/2+r*k*(k+1)/2);
  cliqueCases++;
}
function prime(n){for(let i=2;i*i<=n;i++)if(n%i===0)return false;return n>=2}
function hash(v,r,m,p){let h=0;for(let i=m-1;i>=0;i--)h=(h*r+((v>>i)&1))%p;return h}
for(let m=2;m<=8;m++){
  let p=4*m;while(!prime(p))p++;
  const n=2**m;
  for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){
    let collisions=0;
    const i=31-Math.clz32(a^b);
    assert.notEqual((a>>i)&1,(b>>i)&1);probePairs++;
    for(let r=0;r<p;r++){
      const ha=hash(a,r,m,p),hb=hash(b,r,m,p);
      if(ha===hb)collisions++;
      // For either endpoint, decoder agrees if hashes differ, fair guess otherwise.
      for(let v of [a,b]){
        const hv=hash(v,r,m,p);
        if(ha!==hb)assert.equal(Number(hv===hb),Number(v===b));
        hashChallenges++;
      }
    }
    assert.ok(collisions<=m-1);assert.ok(4*collisions<=p);
    hashPairs++;
  }
}
console.log({colorings,cliqueCases,hashPairs,hashChallenges,probePairs,failures:0});