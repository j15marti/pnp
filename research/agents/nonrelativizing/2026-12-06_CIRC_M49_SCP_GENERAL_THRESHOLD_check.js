"use strict";
function general(){
let checks=0;function assert(x){if(!x)throw Error("failed")}
for(let n=1;n<=12;n++)for(let K=1;K<=n;K++){
 let D=2**Math.ceil(Math.log2(n)),c=D-K;
 for(let y=0;y<2**n;y++){
 let v=Array.from({length:n},(_,i)=>(y>>i)&1),weight=v.reduce((a,b)=>a+b,0),g=0;
 for(let l=0;2**l<D;l++){
 let next=[],bit=(c>>l)&1;
 while(v.length>2){let a=v.pop(),b=v.pop(),z=v.pop();next.push(((a^b)&(a^z))^a);v.push(a^b^z);g++}
 if(v.length===2){let [a,b]=v;next.push((a&b)^(bit*(a^b)));g++}
 else if(v.length===1&&bit)next.push(v[0]);
 v=next;
 }assert(v.length===1&&v[0]===+(weight>=K)&&g<=n-1);checks++
 }
}
return checks
}
console.log(general());
