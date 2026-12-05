// CLOCK-SOI-FIBER-LEDGER: finite semantic checks; node 18+.
const assert = require('node:assert/strict');
let coverChecks=0, bankChecks=0, ledgerChecks=0;
function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
function mapBank(d,r){
  const H=[];
  for(let a=0;a<2**(d*r);a++) for(let b=0;b<2**r;b++){
    H.push(Array.from({length:2**d},(_,x)=>{
      let y=b;for(let i=0;i<r;i++)y^=parity(x & ((a>>(i*d))&((1<<d)-1)))<<i;return y;
    }));
  }return H;
}
for(let d=1;d<=3;d++) for(let r=0;r<=Math.min(d,2);r++){
  const H=mapBank(d,r);
  for(let mask=1;mask<2**(2**d);mask++){
    const S=Array.from({length:2**d},(_,i)=>i).filter(i=>mask&(1<<i));
    // Check the pairwise-independent missing-bin bound by exact counting.
    for(let z=0;z<2**r;z++){
      const missing=H.filter(h=>!S.some(x=>h[x]===z)).length;
      assert(missing*S.length<=H.length*2**r);coverChecks++;
    }
    // Each point is isolatable with probability >=1/2 when 2^r >= 2|S|.
    if(2**r>=2*S.length) for(const x of S){
      const isolated=H.filter(h=>S.every(y=>y===x||h[y]!==h[x])).length;
      assert(2*isolated>=H.length);bankChecks++;
    }
  }
}
// Every deterministic four-seed function to 3-bit tuples; all 4096 maps.
for(let f=0;f<4096;f++){
  const Y=Array.from({length:4},(_,i)=>(f>>(3*i))&7);
  for(const y of new Set(Y)){
    let prev=4, product=1;
    for(let i=1;i<=3;i++){
      const cur=Y.filter(v=>(v>>(3-i))===(y>>(3-i))).length;
      const h=Math.max(0,Math.floor(Math.log2(cur))-1);
      assert(2**h>=cur/4);
      // Threshold: every admitted child has at least 2^h/(h+1) witnesses.
      const prefix=y>>(4-i);
      const children=[0,1].map(b=>Y.filter(v=>(v>>(3-i))===((prefix<<1)|b)).length);
      const maxEligible=children.filter(n=>n*(h+1)>=2**h).length;
      assert(maxEligible*2**h<=(h+1)*prev);
      product*=prev/cur;prev=cur;ledgerChecks++;
    }
    assert(Math.abs(product-4/prev)<1e-9);
  }
}
console.log({coverChecks,bankChecks,ledgerChecks,failures:0});
