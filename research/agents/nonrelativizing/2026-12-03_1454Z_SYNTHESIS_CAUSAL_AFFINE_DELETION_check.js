// node 2026-12-03_1454Z_SYNTHESIS_CAUSAL_AFFINE_DELETION_check.js
// CU, CE = core universal/existential; PU, PE = private universal/existential.
// Independent brute-force QBF evaluator and incremental GF(2) test.
"use strict";
const assert=(b,msg)=>{if(!b) throw Error(msg)};
const U=t=>t===0||t===2;
const C=t=>t===0||t===1;
function game(types,leaf,i=0,mask=0){
 if(i===types.length)return !!leaf(mask);
 const a=game(types,leaf,i+1,mask), b=game(types,leaf,i+1,mask|(1<<i));
 return U(types[i])?a&&b:a||b;
}
function criterion(types,cols,rhs,r){
 const basis=Array(r).fill(0);
 const reduce=a=>{for(let j=r-1;j>=0;j--)if(a&(1<<j)){if(!basis[j])return a;a^=basis[j]}return 0};
 // Reverse scan, query CE at its last preceding CU, not its move.
 let end=types.length;
 for(let i=types.length-1;i>=0;i--){
  if(U(types[i])&&reduce(cols[i]))return false;
  if(types[i]===3){let a=reduce(cols[i]);if(a)basis[31-Math.clz32(a)]=a}
  if(types[i]===0){
   for(let j=i+1;j<end;j++)if(types[j]===1&&reduce(cols[j]))return false;
   end=i;
  }
 }
 for(let j=0;j<end;j++)if(types[j]===1&&reduce(cols[j]))return false;
 return reduce(rhs)===0;
}
function check(types,cols,rhs,r,all=true){
 const core=types.map((t,i)=>C(t)?i:-1).filter(i=>i>=0);
 const proj=mask=>core.reduce((a,j,i)=>a|(((mask>>j)&1)<<i),0);
 const aff=mask=>cols.reduce((a,c,i)=>a^((mask>>i&1)?c:0),rhs)===0;
 const predicted=criterion(types,cols,rhs,r);
 let actual=true;
 const count=2**(2**core.length);
 for(let H=0;H<count;H++){
  if(!all&&H>1000)break;
  const h=x=>Math.floor(H/2**x)%2;
  const a=game(core.map(i=>types[i]),h);
  const b=game(types,x=>h(proj(x))&&aff(x));
  assert(!b||a,"projection fails");
  if(a!==b)actual=false;
  comparisons++;
 }
 assert(actual===predicted,JSON.stringify({types,cols,rhs,r,predicted,actual}));
 if(predicted) safe++;else unsafe++;
 cases++;
}
let cases=0,safe=0,unsafe=0,comparisons=0;
for(let n=1;n<=3;n++)for(let code=0;code<4**n;code++){
 const types=Array.from({length:n},(_,i)=>(code>>(2*i))&3);
 for(let bits=0;bits<2**(n+1);bits++)check(types,Array.from({length:n},(_,i)=>bits>>i&1),bits>>n&1,1);
}
let state=0x5f3759df;
const rnd=m=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>8)%m};
for(let z=0;z<700;z++){
 let n=4,types=Array.from({length:n},()=>rnd(4));
 if(types.every(C))types[rnd(n)]=3;
 let r=2+rnd(2);
 check(types,Array.from({length:n},()=>rnd(2**r)),rnd(2**r),r);
}
// Universalizing core existential moves in their original positions is too strong.
assert(criterion([3,1],[1,1],0,1),"early private response to a known constant policy");
assert(!game([3,0],m=>((m&1)===((m>>1)&1))),"universalized original-order test should fail");
// All assignments pointwise extendible does not imply causal extension.
assert(!criterion([3,0],[1,1],0,1),"future core universal cannot be predicted");
assert([0,1].every(x=>[0,1].some(y=>x===y)),"pointwise totality");
// Test selector identity for all two-bit games and all quantifier patterns.
let selector=0;
for(let pattern=0;pattern<4;pattern++){
 const t=[pattern&1,pattern>>1&1]; // 0 universal, 1 existential
 for(let A=0;A<16;A++)for(let B=0;B<16;B++){
 const a=game(t,x=>A>>x&1),b=game(t,x=>B>>x&1);
 const full=[1,...t.flatMap(v=>[v,v])];
 const leaf=m=>{const e=m&1,x=((m>>1)&1)|(((m>>3)&1)<<1),y=((m>>2)&1)|(((m>>4)&1)<<1);return e?(A>>x&1):(B>>y&1)};
 const before=game(full,m=>(m&1)&&leaf(m)),after=game(full,leaf);
 assert(before===a&&after===(a||b)&&((before!==after)===(!a&&b)),"selector");
 selector++;
 }
}
console.log(JSON.stringify({cases,safe,unsafe,contextComparisons:comparisons,selectorChecks:selector,discrepancies:0}));
