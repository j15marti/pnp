// M49-WTC independent finite checker. node file.js
'use strict';
let seed=49012027;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function rank(rows){let b=new Map();for(let x of rows){while(x){let i=31-Math.clz32(x);if(b.has(i))x^=b.get(i);else{b.set(i,x);break}}}return b.size}
function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
function value(rows,x){return rows.map(r=>parity(r&x)).join('')}
function assert(x){if(!x)throw Error('failed assertion')}
let out={games:0,forcedMoves:0,fibers:0,cuts:0,traces:0,probes:0,cm:0};
for(let game=0;game<16;game++)for(let f=0;f<2;f++)for(let G=0;G<4;G++){
 let base=[0,1].some(u=>[0,1].every(v=>(game>>(2*u+v))&1)),win=false;
 for(let a=0;a<8;a++){let u=a>>2,c=(a>>1)&1,j=a&1,all=true;
  for(let b=0;b<4;b++){let v=b>>1,d=b&1,r=(c===f)&&(((game>>(2*u+v))&1)||(d!==((G>>j)&1)));
   if(!r){all=false;if(!base&&c===f){assert(d===((G>>j)&1));out.forcedMoves++}}
  }
  if(all){win=true;assert(c===f)}
 }assert(win===base);out.games++;
}
for(let t=0;t<500;t++){
 let n=1+rnd(8),L=Array.from({length:rnd(n+1)},()=>rnd(1<<n)),A=Array.from({length:1+rnd(n+1)},()=>rnd(1<<n)),d=rank(L.concat(A))-rank(L),f=new Map();
 for(let x=0;x<(1<<n);x++){let k=value(L,x);if(!f.has(k))f.set(k,new Set());f.get(k).add(value(A,x))}
 for(let a of f.values()){assert(a.size===2**d);out.fibers++}
}
function lin(rows){let x=0;for(let r of rows)if(rnd(7)<3)x^=r;return x}
function basis(rows){let b=[];for(let r of rows)if(rank(b.concat([r]))>b.length)b.push(r);return b}
for(let z=0;z<1000;z++){
 let n=1+rnd(15),T=2+rnd(23),L=basis(Array.from({length:rnd(4)},()=>rnd(1<<n))),S=[],snap=[],reads=[],outputs=[];
 for(let t=0;t<T;t++){
  snap.push(S.slice());let P=Array.from({length:rnd(4)},()=>rnd(1<<n));reads.push(P);
  let pool=L.concat(S,P);outputs.push(lin(pool));S=basis(Array.from({length:rnd(6)},()=>lin(pool)))
 }
 let cover=Array(T).fill(0),rhs=0,weighted=0,cm=snap.reduce((s,x)=>s+x.length,0),p=reads.reduce((s,x)=>s+x.length,0);
 for(let t=0;t<T;t++){let e=t+rnd(T-t),d=rank(L.concat(outputs.slice(t,e+1)))-rank(L),pt=0;
  for(let j=t;j<=e;j++){cover[j]++;pt+=reads[j].length}
  assert(snap[t].length+pt>=d);rhs+=d;weighted+=pt;out.cuts++;
 }
 assert(weighted===cover.reduce((s,c,j)=>s+c*reads[j].length,0));assert(cm+weighted>=rhs);assert(cm+Math.max(...cover)*p>=rhs);out.traces++;out.probes+=p;out.cm+=cm;
}
console.log(JSON.stringify(out));
