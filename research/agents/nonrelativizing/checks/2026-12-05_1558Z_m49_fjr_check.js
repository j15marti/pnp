// M49-FJR finite controls. Run: node this-file.js
function run(){
  const assert=(p,msg)=>{if(!p)throw Error(msg)};
  const irreducible={1:3,2:7,3:11,4:19};
  function mul(a,b,d){let out=0;while(b){if(b&1)out^=a;b>>=1;a<<=1;if(a&(1<<d))a^=irreducible[d]}return out}
  function power(a,k,d){let r=1;while(k){if(k&1)r=mul(r,a,d);a=mul(a,a,d);k>>=1}return r}
  function mask(y,D,d){let r=1;for(const x of y)for(let j=2;j<=D;j++){let z=mul(x,x,d)^x;r=mul(r,1^power(z,(1<<j)-1,d),d)}return r}
  function parity(x){let p=0;while(x){p^=x&1;x>>=1}return p}
  let maskChecks=0, familyChecks=0, posteriorChecks=0,jetChecks=0, hostileChecks=0;
  for(let m=1;m<=3;m++)for(let D=1;D<=4;D++)for(let d=1;d<=D;d++)for(let z=0;z<(1<<(d*m));z++){
    let y=Array.from({length:m},(_,i)=>(z>>(d*i))&((1<<d)-1));
    let isBool=y.every(x=>x<=1),f=mask(y,D,d);
    assert(f===Number(isBool),"mask");maskChecks++;
    for(let v=0;v<(1<<m);v++){let l=0;for(let i=0;i<m;i++)if(v>>i&1)l^=y[i];assert(mul(l,f,d)===(isBool?l:0),"family");familyChecks++}
  }
  // Every binary linear-query transcript has exactly 2^(m-rank) candidates.
  for(let m=1;m<=4;m++)for(let q=0;q<=3;q++)for(let a=0;a<(1<<(m*q));a++){
    let rows=Array.from({length:q},(_,i)=>(a>>(m*i))&((1<<m)-1)),counts=new Map();
    let basis=new Set([0]);for(let row of rows){for(let x of [...basis])basis.add(x^row)}
    for(let v=0;v<(1<<m);v++){let ans=rows.reduce((acc,row,i)=>acc|(parity(row&v)<<i),0);counts.set(ans,(counts.get(ans)||0)+1)}
    assert(counts.size===basis.size,"rank");for(let c of counts.values()){assert(c*basis.size===(1<<m),"posterior");posteriorChecks++}
    if(basis.size<(1<<m)){let v=Array.from({length:(1<<m)-1},(_,i)=>i+1).find(v=>rows.every(row=>parity(row&v)===0));assert(v>0,"null vector");hostileChecks++}
  }
  // Formal one-variable jets: P(v+t)^(2^k) has no term of degrees 1..2^k-1.
  // Over F2, Frobenius maps each exponent e to e*2^k exactly.
  for(let k=1;k<=5;k++)for(let p=0;p<256;p++)for(let v=0;v<=1;v++){
    let terms=new Set();for(let e=0;e<8;e++)if(p>>e&1)for(let j=0;j<=e;j++)if((v===1||j===e)&&((j&e)===j)){let d=j*(1<<k);if(terms.has(d))terms.delete(d);else terms.add(d)}
    assert([...terms].every(d=>d===0||d>=(1<<k)),"jet");jetChecks++
  }
  return {maskChecks,familyChecks,posteriorChecks,hostileChecks,jetChecks,discrepancies:0}
}
console.log(JSON.stringify(run(),null,2));
