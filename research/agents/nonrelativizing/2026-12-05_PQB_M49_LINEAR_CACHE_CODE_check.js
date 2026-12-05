// PQB-LCC49 finite verifier (Node.js; exact integer arithmetic).
// Exhaustive all affine even-word fibers through k=4; deterministic sampled k=5,6.
function ok(x,m){if(!x)throw Error(m)}
const pc=x=>{let z=0;for(;x;x&=x-1)z++;return z};
const parity=x=>pc(x)&1;
const dot=(x,y)=>parity(x&y);
const span=(K,v)=>[...new Set([...K,...K.map(x=>x^v)])].sort((a,b)=>a-b);
let counts={fibers:0,targets:0,banks:0,minimal_support:0,adaptive:0,block:0,star:0};
function test(k,F,K,exhaustive){
 const O=Array.from({length:1<<k},(_,i)=>i).filter(parity);
 const t=Math.log2(K.length);counts.fibers++;
 for(let h=0;h<1<<k;h++){
  if(!K.some(v=>dot(h,v)))continue;counts.targets++;
  const minimal=K.filter(v=>dot(h,v)&&!K.some(w=>w!==v&&dot(h,w)&&(w&v)===w));
  for(const v of minimal){
   ok(K.filter(w=>(w&v)===w).length===2,"minimal support");
   const projected=new Set(F.map(y=>y&~v));
   ok(projected.size===F.length/2,"projection cosets");counts.minimal_support++;
  }
  const pairs=[];for(let j=0;j<F.length;j++)for(let i=0;i<j;i++)if(dot(h,F[i]^F[j]))pairs.push([F[i],F[j]]);
  const hits=(a,y,z)=>((a^y)&(a^z))===0;
  const upper=[...new Set(F.filter(y=>!dot(h,y)).flatMap(y=>Array.from({length:k},(_,i)=>i).filter(i=>(h>>i)&1).map(i=>y^(1<<i))))];
  ok(pairs.every(([y,z])=>upper.some(a=>hits(a,y,z))),"explicit upper");
  const memo=new Map();
  function opt(A){if(A.every(y=>dot(h,y)===dot(h,A[0])))return 0;const key=A.join(",");if(memo.has(key))return memo.get(key);
    let best=Infinity;for(const a of O){const bs=Array.from({length:k},(_,i)=>A.filter(y=>((y^a)>>i)&1)).filter(x=>x.length);
      if(bs.some(b=>b.length===A.length))continue;let cost=1+Math.max(...bs.map(opt));best=Math.min(best,cost)}
    memo.set(key,best);return best;}
  ok(opt(F)===t,"adaptive optimum");counts.adaptive++;
  if(exhaustive){
    let best=Infinity;
    for(let bank=0;bank<(1<<O.length);bank++){
      counts.banks++;
      if(pairs.every(([y,z])=>O.some((a,i)=>((bank>>i)&1)&&hits(a,y,z))))best=Math.min(best,pc(bank));
    }
    ok(best>=2**(t-1),"nonadaptive floor");
  }
 }
}
for(let k=2;k<=4;k++){
 const E=Array.from({length:1<<k},(_,i)=>i).filter(i=>!parity(i));
 const spaces=new Map([["0",[0]]]);
 for(const v of E)for(const K of [...spaces.values()]){const L=span(K,v);spaces.set(L.join(","),L)}
 for(const K of spaces.values()){const seen=new Set();for(const a of E){if(seen.has(a))continue;const F=K.map(v=>a^v).sort((x,y)=>x-y);F.forEach(x=>seen.add(x));test(k,F,K,true)}}
}
let seed=314159;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
for(let k of [5,6])for(let j=0;j<10;j++){let K=[0];for(let r=0;r<1+j%3;r++){let v=(rnd()>>8)&((1<<k)-1);if(parity(v))v^=1;K=span(K,v)}let a=(rnd()>>8)&((1<<k)-1);if(parity(a))a^=1;test(k,K.map(v=>a^v).sort((x,y)=>x-y),K,false)}
for(let t=1;t<=5;t++)for(let ell=1;ell<=t;ell++){
 let F=Array.from({length:1<<t},(_,i)=>Array.from({length:t},(_,j)=>((i>>j)&1)*(3<<(2*j))).reduce((a,b)=>a^b,0));
 const seen=new Set();
 for(let i=0;i<ell;i++)for(const y of F){const v=3<<(2*i);if(y&v)continue;let A=[y^(1<<(2*i)),y^(2<<(2*i))];for(const a of A){ok(!seen.has(a),"disjoint block subcubes");seen.add(a)}counts.block++}
 ok(seen.size===ell*2**t,"block count");
}
for(let m=2;m<=3;m++){let k=1<<m;function syn(y){let z=0;for(let i=0;i<k;i++)if((y>>i)&1)z^=i;return z}
 const map=new Map();for(let y=0;y<1<<k;y++)if(!parity(y)){let a=y^(1<<syn(y));ok(parity(a)===1&&syn(a)===0,"center");if(!map.has(a))map.set(a,[]);map.get(a).push(y);counts.star++}
 ok(map.size===2**(k-m-1),"center count");for(const [a,F] of map){ok(F.length===k,"star size");ok(new Set(F.map(y=>Math.log2(y^a))).size===k,"unique response")}
}
console.log(counts);