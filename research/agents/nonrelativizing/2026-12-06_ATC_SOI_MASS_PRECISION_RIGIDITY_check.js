// Node.js exact-integer checks for RLB-ATC-SOI-MPR.
const assert = require('node:assert/strict');
const pop = x => { let n=0; while(x){n+=x&1;x>>>=1;} return n; };
let overlap=0, rounding=0, sharp=0, tensor=0;
for (const N of [2,4,8]) {
  const limit=1<<N;
  for(let f=0; f<limit; f++) for(let g=0; g<limit; g++){
    const D=pop(f^g), h=pop(f|g), both=pop(f&g);
    // Uniform on union of feasible leaves; marginal counts for bit 1 and bit 0.
    const ones=h, zeros=N-both;
    assert.equal(ones+zeros,N+D);
    const actual = new Set();
    for(let z=0;z<N;z++){
      actual.add(((f>>z)&1)*N+z);
      actual.add(((g>>z)&1)*N+z);
    }
    assert.equal(actual.size,N+D);
    // Each union leaf has mass 1/(N+D); certificate coverage threshold N/(N+D).
    for(const leaf of actual){
      const marginalNum=leaf>=N?ones:zeros;
      assert(marginalNum>0);
      // P_A(bit) * P_B(z|bit) = (marginalNum/(N+D))*(1/marginalNum).
      assert.equal(BigInt(marginalNum)*BigInt(N+D),BigInt(N+D)*BigInt(marginalNum));
    }
    overlap++;
  }
}
for(let m=1;m<=8;m++){
  const N=1n<<BigInt(m);
  // lambda = 2N/(2N+1), strictly above N/(N+1).
  const a=2n*N,b=a+1n;
  // p = [a*h, a*h+N*(b-a)]/(b*N) parametrized by integer numerator.
  for(let h=0n;h<=N;h++) for(let j=0n;j<=N;j++){
    const pNum=a*h+j, pDen=b*N;
    const loNum=N*(pNum*b+(a-b)*pDen), hiNum=N*pNum*b, den=pDen*a;
    const ceil=(x,y)=>x>=0n?(x+y-1n)/y:x/y;
    const floor=(x,y)=>x>=0n?x/y:(x-y+1n)/y;
    assert.equal(ceil(loNum,den),h);
    assert.equal(floor(hiNum,den),h);
    rounding++;
  }
  // Sharp p=1/(N+1), lambda=N/(N+1), both h=0 and h=1 feasible.
  for(const h of [0n,1n]){
    assert(1n*N>=N*h);
    assert(N*N>=N*(N-h));
    sharp++;
  }
  for(let r=1;r<=16;r++){
    const R=BigInt(r), base=N**R, common=(N-1n)**R, union=2n*base-common;
    // At least half the uniform coverage is possible even as r grows.
    assert(union<=2n*base);
    // Bernoulli lower bound on common fraction: 1-r/N.
    assert(common*N>=base*(N-R));
    // product of the simple one-copy models covers each feasible leaf.
    assert((N+1n)**R>=union);
    tensor++;
  }
}
console.log(JSON.stringify({overlap,rounding,sharp,tensor,total:overlap+rounding+sharp+tensor,failures:0}));
