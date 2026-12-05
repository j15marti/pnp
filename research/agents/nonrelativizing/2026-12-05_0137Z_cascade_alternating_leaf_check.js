"use strict";
function check(){
let tables=0,certs=0,partials=0,checks=0,adversarial=0;
const evalTree=(a,q,l=0,start=0)=>{if(l===q.length)return a[start];let h=2**(q.length-l-1),x=evalTree(a,q,l+1,start),y=evalTree(a,q,l+1,start+h);return q[l]?(x|y):(x&y)};
const stream=(a,q)=>{let stack=[];for(let i=0;i<a.length;i++){let x=a[i],j=i,d=q.length-1;while(j&1){x=q[d]?(stack.pop()|x):(stack.pop()&x);j>>=1;d--}stack.push(x)}if(stack.length!==1)throw Error("stack");return stack[0]};
const assert=(x)=>{checks++;if(!x)throw Error("failed")};
for(let m=0;m<=3;m++){
 let B=2**m,M=2**B;
 for(let Q=0;Q<2**m;Q++){
  let q=Array.from({length:m},(_,i)=>(Q>>i)&1),best=Array(M).fill(B+1);
  for(let p=0;p<3**B;p++){
   let z=p,low=[],high=[],mask=0,value=0,cost=0;
   for(let i=0;i<B;i++){let t=z%3;z=Math.floor(z/3);low.push(t===1?1:0);high.push(t===0?0:1);if(t!==2){mask|=1<<i;if(t===1)value|=1<<i;cost++}}
   partials++;
   let l=evalTree(low,q),h=evalTree(high,q);
   if(l===h){let free=(M-1)^mask;for(let f=free;;f=(f-1)&free){let x=value|f;best[x]=Math.min(best[x],cost);if(f===0)break}}
  }
  for(let t=0;t<M;t++){let a=Array.from({length:B},(_,i)=>(t>>i)&1),v=evalTree(a,q);tables++;assert(v===stream(a,q));let count=q.filter(x=>x!==(v?1:0)).length;assert(best[t]===2**count);certs++}
 }
}
let seed=123456789;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
for(let m=1;m<=9;m++){let B=2**m;for(let trial=0;trial<150;trial++){
 let q=Array.from({length:m},()=>rnd()>>>31),a=Array.from({length:B},()=>rnd()>>>31);assert(evalTree(a,q)===stream(a,q));tables++;
 let order=Array.from({length:B},(_,i)=>i);for(let j=B-1;j>0;j--){let k=rnd()%(j+1);[order[j],order[k]]=[order[k],order[j]]}
 for(let target of [0,1]){let counts=Array(2*B).fill(0),bits=Array(B).fill(-1);
 for(let t=0;t<B;t++){let pos=order[t],node=1,want=target,span=B;for(let d=0;d<m;d++){let child=2*node+((pos>>(m-1-d))&1),sib=child^1;span/=2;if(counts[sib]!==span)want=q[d]?0:1;counts[node]++;node=child}counts[node]++;bits[pos]=want;
 if(t===B-1){assert(evalTree(bits,q)===target)}
 else if(m<=6){let lo=bits.map(x=>x<0?0:x),hi=bits.map(x=>x<0?1:x);assert(evalTree(lo,q)===0);assert(evalTree(hi,q)===1)} }
 adversarial++;
 }
}}
return {tables,certs,partials,adversarial,checks};
}
console.log(JSON.stringify(check()));
