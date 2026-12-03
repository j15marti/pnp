// FWB-1 exact finite verifier; node file.js
'use strict';
let games=0, slices=0, roots=0;
function fold(q,v){return q===0?v.some(Boolean):v.every(Boolean);}
function evalGame(k,truth,dual=false){
  function rec(j,a){if(j===k)return Boolean((truth>>BigInt(a))&1n)!==dual;
    return fold((j%2)^Number(dual),[rec(j+1,2*a),rec(j+1,2*a+1)]);}
  return rec(0,0);
}
function wrapped(k,t,b,x1,solo){
  const slots=Array.from({length:k+(solo?2:1)},()=>[]);
  for(let j=0;j<k;j++){slots[j+(solo?2:0)].push(j);slots[j+(solo?1:1)].push(k+j);}
  const a=Array(2*k).fill(0);
  if(!solo)a[0]=x1;
  function rec(s,j){
    if(s===slots.length){let idx=0;for(let i=0;i<k;i++)idx=2*idx+a[(b?0:k)+i];return Boolean((t>>BigInt(idx))&1n)===Boolean(b);}
    if(j===slots[s].length)return rec(s+1,0);
    let v=slots[s][j];if(!solo&&v===0)return rec(s,j+1);
    a[v]=0;let l=rec(s,j+1);a[v]=1;let r=rec(s,j+1);return fold(s%2,[l,r]);
  }
  return rec(0,0);
}
function check(k,t){
 const expected=evalGame(k,t);if(evalGame(k,t,true)===expected)throw Error('duality');
 for(const b of [0,1]){
   const r=[0,1].map(x=>wrapped(k,t,b,x,false));roots+=2;
   if(r.some(Boolean)!==(Boolean(b)===expected))throw Error('merged root');
   if(wrapped(k,t,b,0,true)!==(Boolean(b)===expected))throw Error('singleton root');
   slices+=2;
 }
 games++;
}
for(let k=1;k<=3;k++)for(let t=0n;t<(1n<<BigInt(2**k));t++)check(k,t);
let state=123456789;for(let i=0;i<128;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;check(4,BigInt(state&65535));}
console.log(JSON.stringify({games,slices,roots,discrepancies:0}));
