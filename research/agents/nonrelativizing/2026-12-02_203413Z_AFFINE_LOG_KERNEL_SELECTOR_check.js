// RGT selector reduction checker. Run: node filename.js
"use strict";
const assert=require("node:assert/strict");
let seed=1212026;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
function build(cnf,n){
 const t=Math.ceil(Math.log2(cnf.length)), m=2**t, ell=t+1, cols=[];
 let U=0; // Each affine form is [constant, x mask, u mask].
 const zero=[0,0,0], one=[1,0,0];
 const add=(a,b)=>[a[0]^b[0],a[1]^b[1],a[2]^b[2]];
 const col=(entries)=>{let c=Array.from({length:ell},()=>zero);for(const [i,f] of entries)c[i]=add(c[i],f);cols.push(c);};
 for(let i=1;i<=t;i++){let w=[0,0,1<<U++];col([[0,w],[i,one]]);}
 const leaf=(j,pos)=>{let l=cnf[j%cnf.length][pos];return [l<0?1:0,1<<(Math.abs(l)-1),0];};
 function tree(start,len,pos,bit){
  if(len===1)return leaf(start,pos);
  const left=tree(start,len/2,pos,bit-1),right=tree(start+len/2,len/2,pos,bit-1);
  const out=[0,0,1<<U++];
  col([[0,add(out,left)],[bit,add(left,right)]]);
  return out;
 }
 for(let pos=0;pos<3;pos++){let root=tree(0,m,pos,t);col([[0,root]]);}
 assert(U<30);return {ell,U,cols,n};
}
function parity(x){let z=0;while(x){z^=1;x&=x-1;}return z;}
function affine(f,x,u){return f[0]^parity(f[1]&x)^parity(f[2]&u);}
function evalB(g,x,u){return g.cols.map(c=>c.reduce((b,f,i)=>b|(affine(f,x,u)<<i),0));}
function inSpan(cols,target){const basis=[];for(let z of cols){while(z){let j=31-Math.clz32(z);if(!basis[j]){basis[j]=z;break;}z^=basis[j];}}while(target){let j=31-Math.clz32(target);if(!basis[j])return false;target^=basis[j];}return true;}
function existsU(g,x,lambda){
 const rows=g.cols.map(c=>{let f=[0,0,0];for(let i=0;i<g.ell;i++)if(lambda>>i&1){f[0]^=c[i][0];f[1]^=c[i][1];f[2]^=c[i][2];}return [f[2],f[0]^parity(f[1]&x)];});
 const basis=[];for(let [mask,b] of rows){while(mask){let j=31-Math.clz32(mask);if(!basis[j]){basis[j]=[mask,b];break;}mask^=basis[j][0];b^=basis[j][1];}if(!mask&&b)return false;}return true;
}
let systems=0,history=0,selector=0,direct=0;
for(let trial=0;trial<240;trial++){
 const n=3+rnd(3), m=1+rnd(8);
 const cnf=Array.from({length:m},()=>Array.from({length:3},()=> (1+rnd(n))*(rnd(7)<3?-1:1)));
 const g=build(cnf,n);
 for(let x=0;x<2**n;x++){
  const falsified=cnf.map(cl=>cl.every(l=>((x>>(Math.abs(l)-1)&1)^(l<0?1:0))===0));
  let bad=false;
  for(let lambda=1;lambda<2**g.ell;lambda++){
   const sat=existsU(g,x,lambda),expected=!!(lambda&1)&&falsified[(lambda>>1)%m];
   assert.equal(sat,expected);selector++;if(sat&&(lambda&1))bad=true;
  }
  assert.equal(!bad,!falsified.some(Boolean));history++;
  if(m<=2){let good=true;for(let u=0;u<2**g.U;u++){if(!inSpan(evalB(g,x,u),1))good=false;direct++;}assert.equal(good,!bad);}
 }
 systems++;
}
console.log(JSON.stringify({systems,history,selector,direct,discrepancies:0}));
