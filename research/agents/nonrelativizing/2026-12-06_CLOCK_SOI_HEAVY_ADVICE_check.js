"use strict";
function check(){
 let counts={promiseVectors:0,promiseThresholds:0,heavyDistributions:0,heavyThresholds:0,seedFloors:0};
 function assert(x){if(!x)throw Error("assertion failed")}
 function vectors(n,b,fn,p=[]){if(p.length===n){fn(p);return}for(let a=0;a<=b;a++)vectors(n,b,fn,[...p,a])}
 for(let N of [1,2,4]){let J=2*N,den=3*(J+1),b=12;
 vectors(N,b,p=>{let good=0;for(let j=0;j<J;j++){let num=J+j+2;let ok=p.every(a=>4*Math.abs(a*den-num*b)>b);if(ok){good++;for(let a of p){if(3*a<=b)assert(a*den<num*b);if(3*a>=2*b)assert(a*den>num*b)}}counts.promiseThresholds++}assert(good>=N);counts.promiseVectors++})}
 for(let Q=1;Q<=5;Q++){let J=8*Q,den=2*Q*(J+1),b=12;vectors(4,b,p=>{if(p.reduce((a,v)=>a+v,0)!==b)return;let good=0;for(let j=0;j<J;j++){let num=J+j+2;let ok=p.every(a=>4*Math.abs(a*den-num*b)>b);if(ok){good++;let list=p.map((a,i)=>[a,i]).filter(([a])=>a*den>num*b).map(([,i])=>i);p.forEach((a,i)=>{if(a*Q>=b)assert(list.includes(i))});assert(list.length<=2*Q)}counts.heavyThresholds++}assert(good>=4*Q);counts.heavyDistributions++})}
 for(let m=1;m<=1024;m++){let l=Math.floor(Math.log2(m));assert(2**l-1<m);counts.seedFloors++}
 return counts
}
console.log(JSON.stringify(check(),null,2));
