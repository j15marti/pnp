"use strict";
function parity(x){let v=0;while(x){v^=1;x&=x-1}return v}
function wt(x){let v=0;while(x){v++;x&=x-1}return v}
function span(b){let a=[0];for(const x of b){if(!a.includes(x))a=a.concat(a.map(y=>y^x))}return a}
let odd=Array.from({length:16},(_,i)=>i).filter(i=>parity(i)),maps=0,policies=0,min=999,front=new Set();
for(let q=0;q<16;q++)for(let r=0;r<16;r++){maps++;for(let dec=0;dec<256;dec++){let a=0,b=0;for(const d of odd){let z=parity(d&q)+2*parity(d&r),i=(dec>>(2*z))&3;if(!(d&(1<<i))){if(wt(d)===1)a++;else b++}}policies++;min=Math.min(min,4*a+b);front.add(`${a},${b}`)}}
if(min!==4)throw Error("weighted lower bound");
let pareto=[...front].map(x=>x.split(",").map(Number)).filter(([a,b])=>![...front].map(x=>x.split(",").map(Number)).some(([c,d])=>c<=a&&d<=b&&(c<a||d<b)));
let state=123456789;function rand(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n}
let fibers=0,challengeChecks=0,policyChecks=0;
for(let m=1;m<=3;m++){let n=4*m,H=Array.from({length:m},(_,i)=>15<<(4*i));let all=Array.from({length:1<<n},(_,i)=>i),C=all.filter(x=>H.every(h=>!parity(x&h)));
for(let trial=0;trial<80;trial++){let r=rand(m),D0=span(H.concat(Array.from({length:r},()=>rand(1<<n)))),r0=Math.log2(D0.length)-m;let E=C.filter(x=>D0.every(d=>!parity(x&d)));let D=span(D0.filter(x=>wt(x)<=3));let synd=new Set();let bad=all.filter(x=>D.every(d=>!parity(x&d))&&H.some(h=>parity(x&h)));for(const x of bad)synd.add(H.reduce((v,h,j)=>v|(parity(x&h)<<j),0));if(synd.size+1<2**(m-r0))throw Error("syndrome bound");fibers++;for(let rep=0;rep<8;rep++){let y=bad[rand(bad.length)];let a=C[rand(C.length)],A=E.map(x=>x^a),Y=y^a;let q=rand(1<<n),r=rand(1<<n),counts=Array.from({length:4},()=>Array(n).fill(0));for(const x of A){let z=parity(x&q)+2*parity(x&r);for(let i=0;i<n;i++)counts[z][i]+=((x^Y)>>i)&1}let succ=counts.reduce((s,c)=>s+Math.max(...c),0);if(8*succ>7*A.length)throw Error("robust upper");challengeChecks++;policyChecks+=A.length;}}}
console.log({maps,policies,minWeightedErrorNumerator:min,denominator:20,pareto,fibers,challengeChecks,policyChecks});
