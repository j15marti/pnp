'use strict';
function run(){
let seed=20261205; function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function pop(x){let c=0;for(;x;x&=x-1)c++;return c}
function assert(x,msg){if(!x)throw Error(msg)}
let checks=0,systems=0,controls=0,subdomains=0;
for(let d=1;d<=4;d++){
 const size=1<<d,full=(1<<size)-1,forms=Array.from({length:size},(_,a)=>Array.from({length:size},(_,x)=>((pop(a&x)&1)<<x)).reduce((a,b)=>a|b,0));
 const partcache=new Map();
 function parts(domain,r){const key=domain+":"+r;if(partcache.has(key))return partcache.get(key);let all=new Map([[String(domain),[domain]]]), frontier=[[domain]];
 for(let j=0;j<Math.min(r,d);j++){let next=[];for(const p of frontier)for(let a=1;a<size;a++){let q=p.flatMap(x=>[x&forms[a],x&~forms[a]].filter(Boolean)).sort((a,b)=>a-b);let k=q.join(",");if(!all.has(k)){all.set(k,q);next.push(q)}}frontier=next}
 const v=[...all.values()];partcache.set(key,v);return v}
 for(let it=0;it<70;it++){
 let m=2+rnd(5),v=Array.from({length:m},()=>forms[rnd(size)]^(rnd(2)?full:0));
 if(it%7===0){v=Array.from({length:d},(_,i)=>forms[1<<i]);v.push(full^v.reduce((a,b)=>a^b,0));m=v.length}
 let union=v.reduce((a,b)=>a|b,0);if(union!==full)continue; systems++;
 function kap(dom){let best=Infinity;for(let s=1;s<(1<<m);s++){let k=pop(s);if(k>=best)continue;let z=0;for(let i=0;i<m;i++)if((s>>i)&1)z^=v[i];if((z&dom)===dom)best=k}return best}
 const memo=new Map();
 function win(dom,caps){let key=dom+":"+caps.join(",");if(memo.has(key))return memo.get(key);let ans=v.some(z=>(z&dom)===dom);if(!ans&&caps.length){ans=parts(dom,caps[0]).some(p=>p.every(x=>win(x,caps.slice(1))))}memo.set(key,ans);return ans}
 function balanced(R,q){let a=Math.floor(q/R),b=q%R;return Array.from({length:R},(_,i)=>a+(i<b?1:0))}
 function budget(dom,R,q){if(!R)return win(dom,[]);for(let a=0;a<=Math.min(d,q);a++)if(parts(dom,a).some(p=>p.every(x=>budget(x,R-1,q-a))))return true;return false}
 let ds=[full,...parts(full,1)[Math.min(parts(full,1).length-1,1+rnd(size-1))]];
 for(const dom of ds){subdomains++;let k=kap(dom);assert(Number.isFinite(k),"kap");
 for(let R=1;R<=3;R++)for(let a=0;a<=3;a++){let caps=Array.from({length:R},()=>rnd(d+1));if(a===0)caps=Array(R).fill(0);let bound=caps.reduce((p,r)=>p*(r+1),1);assert(win(dom,caps)===(bound>=k),"round "+[d,k,caps]);checks++}
 }
 const k=kap(full);
 for(let R=1;R<=3;R++)for(let q=0;q<=Math.min(4,k);q++){const caps=balanced(R,q),bound=caps.reduce((a,b)=>a*(b+1),1);assert(budget(full,R,q)===(bound>=k),"budget "+[d,k,R,q]);controls++}
 }
}
return {systems,subdomains,roundComparisons:checks,totalBudgetComparisons:controls,failures:0};
}
console.log(run());
