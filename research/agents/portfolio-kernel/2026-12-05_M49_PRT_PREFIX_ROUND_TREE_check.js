// M49-PRT finite semantic checker. Run: node this_file.js
function checker(){
 const assert=(v)=>{if(!v)throw Error("assertion failed")};
 let banks=0, fibers=0, optima=0, rounds=0, symmetry=0;
 const par=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const word=(x,odd)=>2*x+(par(x)^odd);
 const reply=(d,y,a)=>{let v=word(y,0)^word(a,1);return d-Math.floor(Math.log2(v))+1};
 const outcomes=(d,qs)=>{const m=new Map();for(let y=0;y<2**d;y++){let key=qs.map(a=>reply(d,y,a)).join(",");if(!m.has(key))m.set(key,[]);m.get(key).push(y)}return [...m.values()]};
 const cap=(d,q)=>1+Array.from({length:d},(_,i)=>Math.min(2**i,q)).reduce((a,b)=>a+b,0);
 for(let d=1;d<=4;d++){let M=2**d,best=Array(M+1).fill(0);
  for(let mask=0;mask<2**M;mask++){let qs=[];for(let a=0;a<M;a++)if(mask&(1<<a))qs.push(a);let out=outcomes(d,qs);assert(out.length<=cap(d,qs.length));best[qs.length]=Math.max(best[qs.length],out.length);banks++;
   for(let group of out){let n=group.length;assert((n&(n-1))===0);let a=group[0];assert(a%n===0&&group.every((x,i)=>x===a+i));fibers++}
  }
  for(let q=0;q<=M;q++){assert(best[q]===cap(d,q));optima++}
  for(let y=0;y<M;y++)for(let a=0;a<M;a++)for(let v=0;v<M;v++){assert(reply(d,y,a)===reply(d,y^v,a^v));symmetry++}
 }
 const memo=new Map(), tm=new Map(), bm=new Map();
 function V(d,r,Q){if(!d||!r||!Q)return 1;let key=[d,r,Q].join();if(memo.has(key))return memo.get(key);let v=0;for(let q=0;q<=Math.min(Q,2**d);q++)v=Math.max(v,F(d,q,r-1,Q-q));memo.set(key,v);return v}
 function F(d,q,r,Q){if(!q)return V(d,r,Q);if(!d)return 1;let key=[d,q,r,Q].join();if(tm.has(key))return tm.get(key);let v=0;for(let a=Math.max(0,q-2**(d-1));a<=Math.min(q,2**(d-1));a++)v=Math.max(v,F(d-1,a,r,Q)+F(d-1,q-a,r,Q));tm.set(key,v);return v}
 function brute(d,r,Q){if(!d||!r||!Q)return 1;let key=[d,r,Q].join();if(bm.has(key))return bm.get(key);let M=2**d,best=0;for(let mask=0;mask<2**M;mask++){let qs=[];for(let a=0;a<M;a++)if(mask&(1<<a))qs.push(a);if(qs.length>Q)continue;let val=outcomes(d,qs).reduce((sum,ys)=>sum+brute(Math.log2(ys.length),r-1,Q-qs.length),0);best=Math.max(best,val)}bm.set(key,best);return best}
 for(let d=0;d<=3;d++)for(let r=0;r<=3;r++)for(let Q=0;Q<=6;Q++){let v=V(d,r,Q);assert(v===brute(d,r,Q));if(r)assert(v<=(1+d*Q/r)**r+1e-9);rounds++}
 const example=Array.from({length:5},(_,r)=>({r:r+1,minimumQfor75percent:(()=>{for(let q=0;q<=64;q++)if(V(6,r+1,q)>=48)return q})(),minimumQforExact:(()=>{for(let q=0;q<=64;q++)if(V(6,r+1,q)===64)return q})()}));
 return {banks,fibers,optima,rounds,symmetry,example};
}
console.log(JSON.stringify(checker(),null,2));
