'use strict';
function actualContextCheck(){
const assert=(x)=>{if(!x)throw Error("actual-context reduction mismatch")};
let comparisons=0,coreTrue=0,coreFalse=0,blocked=0;
function test(clauses,n){
const L=(a,u,v)=>clauses[a].some(([j,b])=>j===u&&b===v);
for(let H=0;H<(1<<(2*n));H++){
const h=(u,v)=>!!((H>>(2*u+v))&1);
const core=Array.from({length:n},(_,u)=>u).every(u=>h(u,0)||h(u,1));
const original=clauses.some((_,a)=>Array.from({length:n},(_,u)=>u).every(u=>[0,1].some(v=>h(u,v)&&!L(a,u,v))));
const reduced=core&&clauses.some((c,a)=>c.every(([u])=>[0,1].some(v=>h(u,v)&&!L(a,u,v))));
assert(original===reduced);comparisons++;
if(core){coreTrue++;if(!original)blocked++;}else coreFalse++;
}}
let cs=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)cs.push([i,j,k].map(x=>[x>>1,x&1]));
for(const a of cs)for(const b of cs)test([a,b],2);
let seed=93071;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
for(let j=0;j<500;j++)test(Array.from({length:4},()=>Array.from({length:3},()=>[rand(4),rand(2)])),4);
for(let j=0;j<100;j++){let u=rand(4);test([[[u,0],[u,0],[u,0]],[[u,1],[u,1],[u,1]],...Array.from({length:2},()=>Array.from({length:3},()=>[rand(4),rand(2)]))],4)}
return {comparisons,coreTrue,coreFalse,blocked,assertionFailures:0};
}
console.log(JSON.stringify(actualContextCheck(),null,2));
