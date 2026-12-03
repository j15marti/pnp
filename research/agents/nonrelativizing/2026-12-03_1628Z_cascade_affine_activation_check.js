"use strict";
function check(){
let exhaustive=0,random=0,linear=0,rankChecks=0,deleted=0,conservation=0;
const assert=(b,m)=>{if(!b)throw Error(m)};
function qbf(q,f,i=0,x=0){if(i===q.length)return !!f[x];const a=qbf(q,f,i+1,2*x),b=qbf(q,f,i+1,2*x+1);return q[i]?a||b:a&&b}
function activated(q,f,i=0,x=0,b=1){if(i===q.length)return !b||!!f[x];for(let y=0;y<2;y++){const l=q[i]?y:b,r=q[i]?b^y:b;if(activated(q,f,i+1,2*x,l)&&activated(q,f,i+1,2*x+1,r))return true}return false}
function coefficients(q,x){let suffix=1,mask=0;for(let j=q.length-1;j>=0;j--){if(q[j]){if(suffix)mask|=1<<(q.length-1-j);suffix&=(x>>(q.length-1-j))&1}}return [mask,suffix]}
function parity(a){let p=0;while(a){p^=1;a&=a-1}return p}
function evalActivation(q,x,y){let b=1;for(let j=0;j<q.length;j++){let k=q.length-1-j;if(q[j]){let v=(y>>k)&1;b=((x>>k)&1)?b^v:v}}return b}
function expandedRows(q,f){const rows=[];for(let x=0;x<f.length;x++){if(f[x])continue;const [mask,c]=coefficients(q,x);let a=0n;for(let j=0;j<q.length;j++){let k=q.length-1-j;if((mask>>k)&1){let prefix=x>>(k+1);a|=1n<<BigInt((1<<j)-1+prefix)}}rows.push([a,c])}return rows}
function consistent(rows){const basis=new Map();for(let [a,b] of rows){while(a){const key=a&-a;if(!basis.has(key)){basis.set(key,[a,b]);break}const [c,d]=basis.get(key);a^=c;b^=d}if(!a&&b)return false}return true}
for(let d=1;d<=3;d++){let m=1<<d;for(let p=0;p<m;p++){let q=Array.from({length:d},(_,j)=>(p>>j)&1);for(let t=0;t<(1<<m);t++){const f=Array.from({length:m},(_,x)=>(t>>x)&1),a=qbf(q,f);assert(a===activated(q,f),"activation exhaustive");assert(a===consistent(expandedRows(q,f)),"linear strategy exhaustive");exhaustive++;rankChecks++}for(let x=0;x<m;x++)for(let y=0;y<m;y++){const [mask,c]=coefficients(q,x);assert(evalActivation(q,x,y)===(parity(mask&y)^c),"affine coefficient");linear++}}}
let seed=0x20261203;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16}
for(let t=0;t<1000;t++){let d=4+rnd()%5,m=1<<d,q=Array.from({length:d},()=>rnd()%2),f=Array.from({length:m},()=>rnd()%2);let a=qbf(q,f);assert(a===activated(q,f),"activation random");assert(a===consistent(expandedRows(q,f)),"linear strategy random");random++;rankChecks++}
for(let d=1;d<=8;d++){let m=1<<d,q=Array(d).fill(1),f=Array(m).fill(0),rows=expandedRows(q,f);assert(!consistent(rows),"all false");for(let k=0;k<m;k++){assert(consistent(rows.filter((_,i)=>i!==k)),"deletion");deleted++}
for(let x=0;x<m;x++){let b=1;for(let j=0;j<d;j++){let k=d-1-j,bit=(x>>k)&1,y=bit?0:b;let l=y,r=b^y;assert((l^r)===b&&((bit? r:l)===b),"flow split");conservation++;b=bit?r:l}}}
return {exhaustive,random,linear,rankChecks,deleted,conservation,failures:0}
}
console.log(JSON.stringify(check(),null,2));
