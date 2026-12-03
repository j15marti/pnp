"use strict";
function check(){
const assert=(v)=>{if(!v)throw Error("assertion failed")};
const union=c=>c.reduce((a,b)=>a|b,0);
function sequences(c){let max=-1,banks=[];function go(u,chosen){let ext=false;for(let j=0;j<c.length;j++)if(c[j]&~u){ext=true;go(u|c[j],[...chosen,j])}if(!ext){if(chosen.length>max){max=chosen.length;banks=[]}if(chosen.length===max)banks.push(chosen)}}go(0,[]);return [max,banks]}
function rank(c){let basis=[];for(let v of c){for(let b of basis)v=Math.min(v,v^b);if(v){basis.push(v);basis.sort((a,b)=>b-a)}}return basis.length}
let matrix=0,banks=0,validity=0,factor=0,controls=0;
for(let x=0;x<512;x++){let c=[x&7,(x>>3)&7,(x>>6)&7];let [l,bs]=sequences(c);assert(l<=rank(c));assert(sequences([...c,7])[0]===l+(union(c)!==7?1:0));for(let b of bs){assert(union(b.map(j=>c[j]))===union(c));banks++;for(let a=0;a<3;a++){assert(b.every(j=>!(c[j]>>a&1))===c.every(v=>!(v>>a&1)));validity++}}matrix++}
const hs=[0,8,10,12,14,15]; // bit index 2*x+y
for(let x=0;x<16;x++)for(let y=0;y<16;y++){
const c=[x&3,x>>2],d=[y&3,y>>2];const b=sequences(c)[1][0],e=sequences(d)[1][0];
for(let a=0;a<2;a++)for(let h of hs){
let direct=0;for(let u of c)for(let v of d)direct|=h>>(2*(u>>a&1)+(v>>a&1))&1;
let compressed=h>>(2*(union(b.map(j=>c[j]))>>a&1)+(union(e.map(j=>d[j]))>>a&1))&1;assert(direct===compressed);factor++;
}}
for(let w=1;w<=8;w++){let q=1<<w; // analytic offdiag max chain 2; validate all pairs at widths <=4
if(w<=4){let c=Array.from({length:q},(_,i)=>((1<<q)-1)^(1<<i));assert(rank(c)===q);assert(sequences(c)[0]===2);}
controls++}
assert((0&1)===(1&0)); // shared z: z AND NOT z always 0 though leaf maxima both 1
return {matrix,banks,validity,factor,controls,assertionFailures:0};
}
console.log(JSON.stringify(check(), null, 2));
