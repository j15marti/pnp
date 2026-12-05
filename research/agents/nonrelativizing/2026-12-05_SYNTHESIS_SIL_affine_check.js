// M49-SIL-AFFINE: polynomial conditional-expectation construction, finite controls.
// Node.js; small dimensions use bit-packed vectors (n<=20).
const assert=require("node:assert/strict");
function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
function basis(xs){const b=[];for(let x of xs){for(const y of b)x=Math.min(x,x^y);if(x){b.push(x);b.sort((a,b)=>b-a);}}return b;}
function cut(B,row){const p=B.find(x=>parity(x&row));if(p===undefined)return B.slice();return B.filter(x=>x!==p).map(x=>parity(x&row)?x^p:x);}
function restrict(B,first,n){for(let i=first;i<n;i++)B=cut(B,1<<i);return B;}
function mass(W){return W.reduce((s,B)=>s+(2**B.length-1),0);}
function expected2(W,prefix,first,n){
 return W.reduce((s,B)=>{const Z=restrict(B,first,n),K=cut(Z,prefix);return s+2*(2**K.length-1)+2**B.length-2**Z.length;},0);
}
function construct(W,n){W=W.map(B=>B.slice());const init=mass(W),rows=[];while(mass(W)){
 const old=mass(W);let prefix=0;
 for(let i=0;i<n;i++){let e0=expected2(W,prefix,i+1,n),e1=expected2(W,prefix|(1<<i),i+1,n);assert(e0+e1===2*expected2(W,prefix,i,n));if(e1<e0)prefix|=1<<i;}
 rows.push(prefix);W=W.map(B=>cut(B,prefix));assert(mass(W)*2<=old);
 }
 assert(rows.length<=Math.ceil(Math.log2(init+1)));return rows;
}
let state=934871;function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state;}
let trials=0,nonzero=0;
for(let n=1;n<=10;n++)for(let t=0;t<200;t++){
 let W=Array.from({length:1+rnd()%12},()=>basis(Array.from({length:rnd()%(n+1)},()=>rnd()%(1<<n))));
 const rows=construct(W,n);
 for(const B of W)for(let b=1;b<2**B.length;b++){let v=0;for(let i=0;i<B.length;i++)if((b>>i)&1)v^=B[i];assert(rows.some(row=>parity(v&row)));nonzero++;}
 trials++;
}
console.log(JSON.stringify({trials,nonzero}));