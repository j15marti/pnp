"use strict";
function audit(){
const assert=(a,m)=>{if(!a)throw Error(m)},pc=x=>{let k=0;while(x){x&=x-1;k++}return k},truth=(x,l)=>((x>>(Math.abs(l)-1))&1)^+(l<0);
const S=(l,i)=>[[l[0],-i,i+1],[l[1],-(i+1),i+2],[l[2],i,-(i+2)],[i,i+1,i+2],[-i,-(i+1),-(i+2)]];
const F=[...S([1,2,2],4),...S([1,-2,-2],7),...S([-1,3,3],10),...S([-1,-3,-3],13)];
let words=0,swaps=0;const syn=(x,F)=>F.reduce((a,r,i)=>a|((1^r.reduce((b,l)=>b^truth(x,l),0))<<i),0);
const old=Array.from({length:32768},(_,x)=>syn(x,F));
for(let v=1;v<=15;v++){let pos=[],neg=[];F.forEach((r,i)=>{if(r.includes(v))pos.push(i);if(r.includes(-v))neg.push(i)});for(let i of pos)for(let j of neg){let G=F.map((r,k)=>r.map(l=>(k===i||k===j)&&Math.abs(l)===v?-l:l)),D=(1<<i)|(1<<j);let a=Array(21).fill(0),b=a.slice();for(let x=0;x<32768;x++){let s=old[x];a[pc(s)+2-2*pc(s&D)]++;b[pc(syn(x,G))]++;words++}assert(a.every((c,i)=>c===b[i]),"histogram transfer");swaps++}}
let gate=0;const nae=(a,b,c)=>!(a===b&&b===c);for(let g=0;g<2;g++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let z=0;z<2;z++){const ok=nae(a,b,1-z)&&nae(1-a,z,g)&&nae(1-b,z,g);assert(ok===((z^g)===((a^g)|(b^g))),"functional NAE OR");gate++}
const enc=[...S([1,2,2],3),...S([1,-2,-2],6)];let fibers=[0,0];for(let x=0;x<256;x++)if(enc.every(r=>r.some(l=>truth(x,l))))fibers[x&1]++;assert(fibers[0]===0&&fibers[1]===24,"enforcer");
return {swaps,wordComparisons:words,gateWords:gate,enforcerWords:256,enforcerFibers:fibers};
}
console.log(JSON.stringify(audit(),null,2));
