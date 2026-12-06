'use strict';
const check = function(){
"use strict";
let cases={forcedProgress:0,decoderRuns:0,queries:0,univariateMinQueries:0},seed=20261206;
function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function mod(a,p){return (a%p+p)%p}
function subs(xs){return Array.from({length:2**xs.length},(_,b)=>xs.filter((_,i)=>(b>>i)&1))}
function ev(T,j,x,p){let a=1;for(const t of T)a=mod(a*(x-t),p);for(let i=0;i<j;i++)a=mod(a*x,p);return a}
function val(H,w,T,j,p){return H.reduce((a,x,i)=>mod(a+w[i]*ev(T,j,x,p),p),0)}
function assert(x,m){if(!x)throw Error(m)}
for(const p of [5,7]){
 const X=Array.from({length:p},(_,i)=>i),all=subs(X);
 for(const H of all){
 const m=H.length;if(m<1||m>3||2*m-1>=p)continue;
 for(const S of all){if(S.length+m>p||!H.every(h=>S.includes(h)))continue;
 const s=S.length;
 for(const w of [H.map(()=>1),H.map((_,i)=>i+1)]){
 for(const T of subs(S)){
 if(H.every(h=>T.includes(h)))continue;
 const missing=H.filter(h=>!T.includes(h)).length;
 let j=0;while(j<missing&&!val(H,w,T,j,p))j++;
 assert(j<missing,"nonzero moment progress");
 assert(T.every(t=>!ev(T,j,t,p)),"zero old points");
 assert(S.some(x=>ev(T,j,x,p)),"nonempty legal reply");
 cases.forcedProgress++;
 }
 for(let a=0;a<8;a++){
 let T=[],q=0; const memo=new Map();
 while(T.length<s){
 let next;
 const limit=s===m?m-T.length:m;
 for(let j=0;j<limit;j++){
 const key=T.slice().sort((x,y)=>x-y).join(",")+";"+j;
 let b=memo.get(key);
 if(b===undefined){
 const valid=val(H,w,T,j,p)!==0;
 const allowed=valid?S.filter(x=>ev(T,j,x,p)!==0):S;
 assert(allowed.length>0,"legal response");
 b=allowed[rng(allowed.length)];memo.set(key,b);
 }
 q++;
 if(!T.includes(b)){next=b;break;}
 }
 if(next===undefined)break;
 T.push(next);
 }
 assert(H.every(h=>T.includes(h)),"decoder missing source");
 assert(q<=m*(s+1),"query cap");
 if(s===m){assert(q<=m*(m+1)/2,"triangular bound");cases.univariateMinQueries+=q;}
 cases.decoderRuns++;cases.queries+=q;
 }
 }}
 }
}
return cases;
};
console.log(JSON.stringify(check(),null,2));
