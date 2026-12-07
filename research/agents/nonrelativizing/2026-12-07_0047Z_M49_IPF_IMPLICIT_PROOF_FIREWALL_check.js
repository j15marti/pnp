// M49-IPF finite controls; node >= 18
"use strict";
const assert=require("node:assert/strict");
let checks=0, cases=0, sat=0, unsat=0;
const ok=(v)=>{assert(v);checks++};
function clauses(n){let out=[];for(let i=0;i<3**n;i++){let a=i,c=[];for(let j=1;j<=n;j++){let t=a%3;a=Math.floor(a/3);if(t)c.push(t===1?j:-j)}out.push(c)}return out}
const val=(x,l)=>Boolean((x>>(Math.abs(l)-1))&1)===(l>0);
const fails=(x,c)=>c.every(l=>!val(x,l));
function prefixClause(x,k){return Array.from({length:k},(_,j)=>(x>>j)&1?-(j+1):j+1)}
function test(n,F){
 cases++;let bad=0;
 for(let x=0;x<2**n;x++){
  let j=F.findIndex(c=>fails(x,c)), C=prefixClause(x,n);
  let valid=j>=0&&F[j].every(l=>C.includes(l));
  let satisfying=F.every(c=>!fails(x,c));
  ok(valid===!satisfying);
  bad+=!valid;
  let product=1,total=0;
  for(let c of F){let b=Number(!fails(x,c));total+=product*(1-b);product*=b}
  ok(total===1-product);ok(product===Number(satisfying));
 }
 ok(bad===Array.from({length:2**n},(_,x)=>x).filter(x=>F.every(c=>!fails(x,c))).length);
 if(bad)sat++;else unsat++;
 for(let k=0;k<n;k++)for(let x=0;x<2**k;x++){
  let C=prefixClause(x,k),L=prefixClause(x,k+1),R=prefixClause(x+2**k,k+1);
  ok(L.includes(k+1)&&R.includes(-(k+1)));
  ok(JSON.stringify(L.filter(l=>l!==k+1))===JSON.stringify(C));
  ok(JSON.stringify(R.filter(l=>l!==-(k+1)))===JSON.stringify(C));
 }
}
for(let n=1;n<=2;n++){let C=clauses(n);for(let m=0;m<2**C.length;m++)test(n,C.filter((_,j)=>(m>>j)&1))}
let seed=17;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
for(let i=0;i<1024;i++){let C=clauses(3);test(3,C.filter(()=>rnd()%7<3))}
for(let n=1;n<=12;n++){for(let y=0;y<2**n;y++){let F=Array.from({length:n},(_,i)=>[((y>>i)&1)?i+1:-(i+1)]);ok(F.every(c=>!fails(y,c)));let D=prefixClause(y,n);ok(F.every(c=>!c.every(l=>D.includes(l))))}}
console.log(JSON.stringify({cases,sat,unsat,checks}));