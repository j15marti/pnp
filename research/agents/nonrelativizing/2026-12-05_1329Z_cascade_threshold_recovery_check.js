/* M49-CTR round capacity and threshold game finite checker. Run: node FILE.js. */
function check(){
 let capacities=0, recovery=0, leaves=0, games=0, ranges=0;
 const cap=(r,Q)=>{if(!r)return 1n;const a=Math.floor(Q/r),b=Q%r;return BigInt(a+1)**BigInt(r-b)*BigInt(a+2)**BigInt(b)};
 const memo=new Map();
 function dp(r,Q){if(!r)return 1n;const key=r+":"+Q;if(memo.has(key))return memo.get(key);let best=0n;for(let q=0;q<=Q;q++){const v=BigInt(q+1)*dp(r-1,Q-q);if(v>best)best=v;}memo.set(key,best);return best;}
 function assert(b){if(!b)throw Error("assertion failed");}
 for(let r=0;r<=12;r++)for(let Q=0;Q<=60;Q++){assert(cap(r,Q)===dp(r,Q));capacities++;}
 let seed=163013;
 const rnd=m=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*m);};
 // Random trees with adaptive q and early stopping; encode actual branch using capacity slots.
 function tree(r,Q,lo,hi){if(!r||!Q||lo===hi||rnd(7)===0)return {out:lo,lo,hi};const q=rnd(Math.min(Q,5)+1), cuts=Array.from({length:q},()=>lo+rnd(hi-lo+1)).sort((a,b)=>a-b);const children=[];for(let j=0;j<=q;j++){const a=j===0?lo:cuts[j-1]+1,b=j===q?hi:cuts[j];children[j]=a<=b?tree(r-1,Q-q,a,b):null;}return {q,cuts,children,r,Q,lo,hi};}
 function encode(t,y){if(t.out!==undefined)return 0n;let j=0;while(j<t.q&&t.cuts[j]<y)j++;return BigInt(j)*cap(t.r-1,t.Q-t.q)+encode(t.children[j],y);}
 function decode(t,code){if(t.out!==undefined)return t.out;const c=cap(t.r-1,t.Q-t.q),j=Number(code/c);return decode(t.children[j],code%c);}
 function actual(t,y){if(t.out!==undefined)return t.out;let j=0;while(j<t.q&&t.cuts[j]<y)j++;return actual(t.children[j],y);}
 for(let k=0;k<1000;k++){const r=1+rnd(7),Q=rnd(18),n=1+rnd(7),M=1<<n,t=tree(r,Q,0,M-1),outputs=new Set();for(let y=0;y<M;y++){const z=encode(t,y);assert(z<cap(r,Q));assert(decode(t,z)===actual(t,y));recovery+=2;outputs.add(z.toString());}assert(BigInt(outputs.size)<=cap(r,Q));leaves++;}
 // Abstract short-program output relation, arbitrary deterministic program outputs.
 for(let n=1;n<=3;n++){const M=1<<n;for(let mask=0;mask<(1<<M)-1;mask++){const bad=Array.from({length:M},(_,i)=>i).filter(i=>mask>>i&1),y=Array.from({length:M},(_,i)=>i).find(i=>!(mask>>i&1));for(let t=0;t<M;t++){const root=Array.from({length:M},(_,a)=>a).some(a=>a<=t&&!bad.includes(a));assert(root===(y<=t));games++;if(!root){const responses=Array.from({length:M},(_,a)=>a<=t?bad.indexOf(a):bad.indexOf(0));assert(responses.every((b,a)=>a>t||bad[b]===a));assert(new Set(responses).size===t+1);ranges+=2;}}}}
 // Optimal balanced construction: q thresholds split capacity into equally sized slots.
 for(let r=1;r<=5;r++)for(let Q=0;Q<=12;Q++){const C=Number(cap(r,Q));for(let y=0;y<C;y++){let lo=0,rr=r,qq=Q;while(rr){const q=Math.floor(qq/rr),child=Number(cap(rr-1,qq-q));const slot=Math.floor((y-lo)/child);assert(slot>=0&&slot<=q);lo+=slot*child;qq-=q;rr--;recovery++;}assert(lo===y);recovery++;}}
 return {capacities,recovery,leaves,games,ranges,total:capacities+recovery+leaves+games+ranges};
}
console.log(JSON.stringify(check()));
