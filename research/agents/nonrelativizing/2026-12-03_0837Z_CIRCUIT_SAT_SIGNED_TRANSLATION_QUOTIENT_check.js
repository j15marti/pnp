// SQT-1: deterministic signed-translation quotient checks. Node.js, no dependencies.
"use strict";
const assert = require("node:assert/strict");
const pc = x => {let c=0;for(;x;x&=x-1)c++;return c;};
const parity=x=>pc(x)&1;
function evalf(f,x){let b=0;for(const s of f)if((s&x)===s)b^=1;return b;}
function deriv(f,v){const out=new Set();for(const s of f){for(let a=s&v;a;a=(a-1)&(s&v)){const t=s^a;if(out.has(t))out.delete(t);else out.add(t);}}return [...out];}
function kernel(basis,rows){let B=basis.slice();for(const row of rows){const i=B.findIndex(v=>row(v));if(i<0)continue;const p=B[i];B=B.filter((_,j)=>j!==i).map(v=>row(v)?v^p:v);}return B;}
function discover(f,n,m){let B=Array.from({length:m},(_,i)=>1<<(n+i));const d=Math.max(0,...f.map(pc));for(let j=d-1;j>=1;j--){const ds=B.map(v=>new Set(deriv(f,v).filter(s=>pc(s)===j)));const mons=[...new Set(ds.flatMap(s=>[...s]))];const coeff=new Map(B.map((v,i)=>[v,ds[i]])); // row values only for original basis; use simultaneous elimination in coefficient space.
const masks=mons.map(s=>B.reduce((a,v,i)=>a|(coeff.get(v).has(s)?1<<i:0),0));
const K=kernel(B.map((_,i)=>1<<i),masks.map(mask=>v=>parity(v&mask)));
B=K.map(k=>B.reduce((a,v,i)=>a^((k>>i&1)?v:0),0));}
return B;}
function span(B){let S=[0];for(const v of B)S=S.concat(S.map(x=>x^v));return S.sort((a,b)=>a-b);}
function echelon(B,n,m){B=B.slice();let P=[];for(let j=n;j<n+m;j++){const k=B.findIndex(v=>v>>j&1);if(k<0)continue;const v=B[k];B=B.filter((_,i)=>i!==k).map(w=>w>>j&1?w^v:w);P.push([j,v]);}return P;}
function brute(f,x,n,m,Q,i=0){if(i===m)return evalf(f,x);const a=brute(f,x,n,m,Q,i+1),b=brute(f,x|(1<<(n+i)),n,m,Q,i+1);return Q>>i&1?a|b:a&b;}
function quotient(f,x,n,m,Q,B){const P=new Map(echelon(B,n,m).map(([j,v])=>[j,evalf(f,v)^evalf(f,0)]));function go(i,z){if(i===m){const b=evalf(f,z);return [b,1^b];}const j=n+i,op=(a,b)=>Q>>i&1?a|b:a&b;if(P.has(j)){const [a,b]=go(i+1,z);return P.get(j)?[op(a,b),op(a,b)]:[a,b];}const a=go(i+1,z),b=go(i+1,z|(1<<j));return [op(a[0],b[0]),op(a[1],b[1])];}return go(0,x)[0];}
function check(f,n,m,allQ){const B=discover(f,n,m), expected=[];for(let y=0;y<1<<m;y++){const v=y<<n,c=evalf(f,v)^evalf(f,0);let good=true;for(let z=0;z<1<<(n+m);z++)if((evalf(f,z^v)^evalf(f,z))!==c){good=false;break;}if(good)expected.push(v);}assert.deepEqual(span(B),expected);let count=0;for(let x=0;x<1<<n;x++)for(const q of allQ){assert.equal(quotient(f,x,n,m,q,B),brute(f,x,n,m,q));count++;}return count;}
let seed=20261203;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
let polys=0,games=0;for(let a=0;a<256;a++){const f=Array.from({length:8},(_,i)=>i).filter(i=>a>>i&1);games+=check(f,0,3,[0,1,2,3,4,5,6,7]);polys++;}
for(let t=0;t<240;t++){const n=t%3,m=3+t%4,d=1+t%4;const f=Array.from({length:1<<(n+m)},(_,i)=>i).filter(i=>pc(i)<=d&&(rand()>>>29)<3);games+=check(f,n,m,Array.from({length:12},()=>rand()>>>(32-m)));polys++;}
let controls=0;for(let m=1;m<=7;m++){const f=[0,...Array.from({length:m},(_,i)=>(1<<i)|(1<<(m+i)))];assert.equal(discover(f,0,2*m).length,0);assert.equal(quotient(f,0,0,2*m,((1<<m)-1)<<m,[]),1);controls++;}
console.log(JSON.stringify({polynomials:polys,game_comparisons:games,nondegenerate_controls:controls,discrepancies:0}));
