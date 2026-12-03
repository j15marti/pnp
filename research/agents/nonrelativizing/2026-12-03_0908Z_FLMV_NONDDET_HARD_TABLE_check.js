// UHU-2: finite nondeterministic hard-table and witness-order regression.
"use strict";
function run(){
const d=3,wit=3,L=1<<d,W=1<<wit,baseN=2+d+wit,cap=16;
let codes=0,witnessEvaluations=0,tableChecks=0,mismatchChecks=0,matchChecks=0;
const functions=new Map();
function eval1(op,a,b,o,x,u){
 const base=[0,1,...Array.from({length:d},(_,i)=>(x>>i)&1),...Array.from({length:wit},(_,i)=>(u>>i)&1)];
 const read=(j)=>j<baseN?base[j]:0;
 const g=(op>>(2*read(a)+read(b)))&1;
 return o===baseN?g:read(o)
}
for(let op=0;op<16;op++)for(let a=0;a<cap;a++)for(let b=0;b<cap;b++)for(let o=0;o<cap;o++){
 const responses=[];let t=0;codes++;
 for(let x=0;x<L;x++){let row=[];for(let u=0;u<W;u++){row.push(eval1(op,a,b,o,x,u));witnessEvaluations++}responses.push(row);t|=Number(row.some(Boolean))<<(L-1-x)}
 if(!functions.has(t))functions.set(t,responses)
}
const first=Array.from({length:1<<L},(_,i)=>i).find(i=>!functions.has(i));
if(first===undefined)throw Error("no missing table");
const bit=(t,x)=>(t>>(L-1-x))&1;
for(let t=0;t<1<<L;t++){
 let H=true;const representable=new Set();
 for(const [v,rows] of functions){
   const mismatch=rows.some((row,x)=>bit(t,x)===0?row.some(Boolean):row.every(y=>!y));
   if(mismatch!==(v!==t))throw Error("mismatch");
   mismatchChecks++;
   const matches=rows.every((row,x)=>bit(t,x)===1?row.some(Boolean):row.every(y=>!y));
   if(matches!==(v===t))throw Error("match");matchChecks++;
   H=H&&mismatch;if(matches)representable.add(v)
 }
 const J=Array.from({length:t},(_,x)=>x).every(x=>functions.has(x));
 if((H&&J)!==(t===first)||representable.has(t)!==functions.has(t))throw Error("lex");
 tableChecks++
}
return {codes,witnessEvaluations,distinctTables:functions.size,firstMissingTable:first,tableChecks,mismatchChecks,matchChecks,discrepancies:0}
}
if(typeof module!=="undefined")module.exports=run;
if(typeof require!=="undefined"&&require.main===module)console.log(JSON.stringify(run()));
