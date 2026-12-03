// SCA-HUP-1: finite dual-rail Horn and one-unit query checker.
// Node.js; no dependencies. Conditional hard-table acquisition not tested.
function assert(x){if(!x)throw Error("mismatch")}
const bit=(m,i)=>(m>>i)&1;
const rail=(i,v)=>2*i+v+1;
const gate=(i,a,b,f)=>[[-rail(i,0),-rail(i,1)],...Array.from({length:4},(_,k)=>[-rail(a,k>>1),-rail(b,k&1),rail(i,bit(f,k))])];
const fact=(i,v)=>[[-rail(i,0),-rail(i,1)],[rail(i,v)]];
const sat=(C,m)=>C.every(c=>c.some(l=>bit(m,Math.abs(l)-1)===(l>0?1:0)));
let local=0,systems=0,models=0,pairs=0;
for(let f=0;f<16;f++)for(let a=0;a<2;a++)for(let b=0;b<2;b++){
 const C=[...fact(0,a),...fact(1,b),...gate(2,0,1,f)];
 let n=0;for(let m=0;m<64;m++){if(sat(C,m)){n++;assert(bit(m,rail(2,1)-1)===bit(f,2*a+b))}local++}assert(n===1)
}
let seed=20261203;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
for(let trial=0;trial<400;trial++){
 const n=2+rnd(4),v=[rnd(2),rnd(2)],C=[...fact(0,v[0]),...fact(1,v[1])];
 for(let i=2;i<n;i++){let a=rnd(i),b=rnd(i),f=rnd(16);C.push(...gate(i,a,b,f));v.push(bit(f,2*v[a]+v[b]))}
 assert(C.every(c=>c.length<=3&&c.filter(l=>l>0).length<=1));
 let hits=[];for(let m=0;m<1<<(2*n);m++){if(sat(C,m))hits.push(m);models++}
 assert(hits.length===1);for(let i=0;i<n;i++){
 assert(bit(hits[0],rail(i,1)-1)===v[i]);
 for(let b=0;b<2;b++){const Q=[...C,[b?rail(i,1):-rail(i,1)]];assert(sat(Q,hits[0])===(b===v[i]));pairs++}
 }systems++
}
const result={local,systems,models,pairs,discrepancies:0};
if(typeof console!=="undefined")console.log(result);