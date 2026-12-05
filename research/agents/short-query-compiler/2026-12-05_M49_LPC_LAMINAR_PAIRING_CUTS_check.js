// M49-LPC finite checker, Node.js, no dependencies.
"use strict";
const assert = require("node:assert/strict");
const n=3, M=1<<n;
let checks={matchings:0,cuts:0,swaps:0,optimal:0,restriction:0,temporal:0};
function* matchings(S){
 if(!S.length){yield [];return;}
 for(let j=1;j<S.length;j++) for(const rest of matchings(S.filter((_,i)=>i!==0&&i!==j))) yield [[S[0],S[j]],...rest];
}
function inCut(x,u,d,n){return (x>>(n-d))===u;}
function cross(E,u,d,n){return E.filter(([a,b])=>inCut(a,u,d,n)!==inCut(b,u,d,n));}
function treePair(S,n){
 const E=[];
 function rec(u,d){
  if(d===n)return S.includes(u)?u:null;
  let a=rec(2*u,d+1),b=rec(2*u+1,d+1);
  if(a!==null&&b!==null){E.push([a,b]);return null;}
  return a===null?b:a;
 }
 return {E,fix:rec(0,0)};
}
function cutList(n){let L=[];for(let d=1;d<=n;d++)for(let u=0;u<(1<<d);u++)L.push([u,d]);return L;}
let cuts=cutList(n);
for(let mask=0;mask<(1<<M);mask++){
 const S=Array.from({length:M},(_,i)=>i).filter(i=>(mask>>i)&1);
 const {E,fix}=treePair(S,n);
 assert.equal(fix!==null,S.length%2===1);
 for(const [u,d] of cuts){
  let count=S.filter(x=>inCut(x,u,d,n)).length;
  assert.equal(cross(E,u,d,n).length,(count-(fix!==null&&inCut(fix,u,d,n)?1:0))%2);
  checks.optimal++;
 }
 if(S.length%2)continue;
 for(const E of matchings(S)){
  checks.matchings++;
  for(const [u,d] of cuts){
   const C=cross(E,u,d,n);
   assert.equal(C.length%2,S.filter(x=>inCut(x,u,d,n)).length%2);
   checks.cuts++;
   if(C.length<2)continue;
   const [p,q]=C.slice(0,2).map(e=>inCut(e[0],u,d,n)?e:[e[1],e[0]]);
   let E2=E.filter(e=>!e.includes(p[0])&&!e.includes(q[0]));
   E2.push([p[0],q[0]],[p[1],q[1]]);
   assert.equal(cross(E2,u,d,n).length,C.length-2);
   for(const [v,f] of cuts)assert.ok(cross(E2,v,f,n).length<=cross(E,v,f,n).length);
   checks.swaps++;
  }
 }
}
// Every matching on two copies of every subset of 2-bit assignments.
for(let mask=0;mask<16;mask++){
 let A=[0,1,2,3].filter(x=>(mask>>x)&1), S=A.concat(A.map(x=>x+4));
 for(let E of matchings(S)){
  const C=cross(E,0,1,3);
  const endpoints=C.map(e=>e.find(x=>x<4)).sort((a,b)=>a-b);
  let local=E.filter(([a,b])=>a<4&&b<4);
  for(let i=0;i+1<endpoints.length;i+=2)local.push([endpoints[i],endpoints[i+1]]);
  let used=local.flat();let fixed=endpoints.length%2?endpoints.at(-1):null;
  if(fixed!==null)used.push(fixed);
  assert.deepEqual(used.sort((a,b)=>a-b),A);
  assert.equal(fixed!==null,A.length%2===1);
  checks.restriction++;
 }
}
// Explicit regional parity source, D=4 regions, each duplicated by z.
for(let U=0;U<16;U++){
 let S=[];for(let j=0;j<4;j++)for(let z=0;z<2;z++)for(let x=0;x<2;x++)if(!x||((U>>j)&1))S.push(4*j+2*z+x);
 let {E}=treePair(S,4);
 for(let j=0;j<4;j++){
  assert.equal(cross(E,2*j,3,4).length,1^((U>>j)&1));checks.temporal++;
 }
}
console.log(JSON.stringify(checks));
