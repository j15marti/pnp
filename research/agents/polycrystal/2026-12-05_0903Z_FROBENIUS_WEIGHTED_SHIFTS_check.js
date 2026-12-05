// Standalone deterministic GF(256) checker. Run with node.
function checkFWS(){
  const stats={sparseFixtures:0,sparseMoments:0,sparseIdentityChecks:0,additiveFixtures:0,additiveIdentityChecks:0,restorationChecks:0,aliasChecks:0,denseControls:0,failures:0};
  let seed=0x5f3759df;
  const rng=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
  const assert=(b,msg)=>{if(!b)throw Error(msg)};
  const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;a=(a<<1)^((a&128)?0x11b:0);b>>>=1}return c};
  const pow=(a,e)=>{let y=1;while(e>0){if(e%2)y=mul(y,a);a=mul(a,a);e=Math.floor(e/2)}return y};
  const inv=a=>{assert(a!==0,"inverse of zero");return pow(a,254)};
  const polyMul=(a,b)=>{const z=Array(a.length+b.length-1).fill(0);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)z[i+j]^=mul(a[i],b[j]);return z};
  const evalPoly=(a,x)=>{let y=0;for(let i=a.length-1;i>=0;i--)y=mul(y,x)^a[i];return y};
  function bank(E){
    E=[...new Set(E.filter(e=>e>0))];let g=1;while(g<256&&E.some(e=>pow(g,e)===1))g++;
    if(g===256)return null;
    let a=[1];for(const root of new Set(E.map(e=>pow(g,e))))a=polyMul(a,[root,1]);
    const scale=inv(evalPoly(a,1));a=a.map(c=>mul(c,scale));
    const shifts=a.map((_,j)=>pow(g,j));
    for(const e of [0,...E]){let sum=0;for(let j=0;j<a.length;j++)sum^=mul(a[j],pow(shifts[j],e));assert(sum===(e===0?1:0),"moment");stats.sparseMoments++}
    return {shifts,weights:a};
  }
  function use(P,v,x,shifts,weights){
    let y=rng()&255,old=y;
    for(let j=0;j<shifts.length;j++){const l=shifts[j],a=x.map(q=>mul(l,q));for(let k=0;k<a.length;k++)a[k]^=v[k];y^=mul(weights[j],P(a));for(let k=0;k<a.length;k++)a[k]^=v[k];for(let k=0;k<a.length;k++)assert(mul(inv(l),a[k])===x[k],"restoration");stats.restorationChecks++}
    assert((old^y)===P(v),"filter identity");
  }
  for(let j=0;j<120;j++){
    const exps=[...new Set(Array.from({length:1+rng()%10},()=>2**(rng()%20)))];
    const c=exps.map(()=>rng()&255),constant=rng()&255;
    const P=([x])=>exps.reduce((a,e,i)=>a^mul(c[i],pow(x,e)),constant);
    const b=bank(exps);assert(b,"sparse Frobenius bank");stats.sparseFixtures++;
    for(let i=0;i<24;i++){use(P,[rng()&255],[rng()&255],b.shifts,b.weights);stats.sparseIdentityChecks++}
  }
  for(let j=0;j<120;j++){
    const w=1+rng()%3;
    const factors=Array.from({length:w},()=>({c:rng()&255,terms:Array.from({length:1+rng()%4},()=>[rng()%2,2**(rng()%20),rng()&255])}));
    const P=z=>factors.reduce((p,f)=>mul(p,f.terms.reduce((a,[i,e,c])=>a^mul(c,pow(z[i],e)),f.c)),1);
    const shifts=Array.from({length:2**(w+1)-1},(_,i)=>i+1);
    stats.additiveFixtures++;
    for(let i=0;i<24;i++){use(P,[rng()&255,rng()&255],[rng()&255,rng()&255],shifts,shifts.map(()=>1));stats.additiveIdentityChecks++}
  }
  assert(bank([255])===null,"alias");for(let l=1;l<256;l++){assert(pow(l,255)===1,"alias power");stats.aliasChecks++}
  for(let k=1;k<=7;k++){
    const D=2**k-1;
    for(const m of new Set([1,Math.ceil(D/2),D])){
      const shifts=Array.from({length:m},(_,j)=>j+1);
      const weights=shifts.map((l,i)=>shifts.reduce((p,a,j)=>i===j?p:mul(p,mul(a,inv(a^l))),1));
      let moment=0;for(let i=0;i<m;i++)moment^=mul(weights[i],pow(shifts[i],m));assert(moment!==0,"dense moment");
      let bad=false;for(let x=0;x<256;x++){let y=0;for(let i=0;i<m;i++)y^=mul(weights[i],pow(1^mul(shifts[i],x),D));if(y!==1){bad=true;break}}
      assert(bad,"dense extension counterexample");stats.denseControls++;
    }
  }
  return stats;
}
console.log(JSON.stringify(checkFWS(),null,2));
