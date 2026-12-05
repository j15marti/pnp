// Node.js; exhaustive semantic checks, not a SAT-runtime benchmark.
const assert = require("node:assert/strict");
let polynomials=0, sparseChecks=0, relations=0, candidateChecks=0, falseAccepts=0;
function wt(i){let w=0;while(i){w+=i&1;i>>>=1;}return w;}
for(let r=0;r<=4;r++){
  const N=1<<r;
  for(let mask=0;mask<(1<<N);mask++){
    const f=Array.from({length:N},(_,i)=>(mask>>>i)&1);
    const coeff=f.slice();
    for(let j=0;j<r;j++)for(let i=0;i<N;i++)if(i&(1<<j))coeff[i]^=coeff[i^(1<<j)];
    let d=0;for(let i=0;i<N;i++)if(coeff[i])d=Math.max(d,wt(i));
    if(mask){
      assert(f.reduce((a,b)=>a+b,0)>=2**(r-d));
      assert(f.some((bit,i)=>bit&&wt(i)<=d));
      polynomials++;sparseChecks++;
    }
  }
}
// b=r=2, all 16-bit relations and all subsets of four witness strings.
for(let R=0;R<65536;R++){
  const row=Array.from({length:4},(_,a)=>(R>>>(4*a))&15);
  const bad=row.reduce((m,v,a)=>m|((v?1:0)<<a),0);
  const rootSAT=bad!==15;
  relations++;
  for(let S=0;S<16;S++){
    let B=0;
    for(let a=0;a<4;a++)if(row[a]&S)B|=1<<a;
    assert.equal(B&~bad,0);
    const missed=!!(bad&~B);
    assert.equal(!missed,B===bad);
    const pred=B!==15;
    if(!pred)assert.equal(rootSAT,false);
    if(!missed)assert.equal(pred,rootSAT);
    if(pred!==rootSAT && !missed)falseAccepts++;
    candidateChecks++;
  }
}
assert.equal(falseAccepts,0);
console.log(JSON.stringify({polynomials,sparseChecks,relations,candidateChecks,falseAccepts}));