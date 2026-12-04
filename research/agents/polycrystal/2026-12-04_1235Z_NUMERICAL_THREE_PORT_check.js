// NCBT-2: local exact three-port bank and hub checks, domain 1..4
const assert=b=>{if(!b)throw Error("assert")};const V=[1,2,3,4];let port=0,hub=0,bank=0;
function ok(t,w,z){const Lp=1+t,Lm=2-t;return (2>w||2>z)&&(2<w||2<z)&&(2>w||2>Lm)&&(2>z||2>Lp)}
for(let t=0;t<2;t++)for(const w of V){const exist=V.some(z=>ok(t,w,z));assert(exist===(t?w>2:w<2));port++}
for(const w of V)for(const e of V){assert(((2>w||2>e)&&(2<w||2<e))===((w<2&&e>2)||(w>2&&e<2)));hub++}
for(let truth=0;truth<8;truth++)for(let neg=0;neg<8;neg++){const t=[0,1,2].map(i=>truth>>i&1),l=t.map((v,i)=>v^(neg>>i&1));for(const w1 of V)for(const w2 of V)for(const w3 of V){const w=[w1,w2,w3];const allowed=t.every((v,i)=>V.some(z=>ok(v,w[i],z)))&&((2-l[0]<2+l[1])||(2-l[0]<2+l[2]));const expected=t.every((v,i)=>v?w[i]>2:w[i]<2)&&l.some(Boolean);assert(allowed===expected);bank++}}
const results={port,hub,bank};console.log(results);