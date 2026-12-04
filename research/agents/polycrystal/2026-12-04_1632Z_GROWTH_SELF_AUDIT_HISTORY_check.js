// Independent finite checks: exhaustive fixed points and synchronous Horn waves.
function checker(){
 let state=884321;function rnd(k){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%k}
 function eq(a,b){return JSON.stringify(a)===JSON.stringify(b)}
 function assert(x){if(!x)throw Error("disagreement")}
 function step(C,x,r){const z=r.slice();for(const [a,b,c] of C)z[a]=Math.max(z[a],Math.min(x+1,Math.min(r[b],r[c])+1));return z}
 function fixed(C,x,r){const z=r.map(()=>1);for(const [a,b,c] of C)z[a]=Math.max(z[a],Math.min(x+1,Math.min(r[b],r[c])+1));return eq(r,z)}
 let directional=0,fixedPoints=0,horn=0,mutations=0;
 for(let trial=0;trial<200;trial++){
  const n=3+rnd(3),x=1+rnd(4),C=[];for(let j=0;j<1+rnd(12);j++){let a=rnd(n),b=(a+1+rnd(n-1))%n,c=(b+1)%n;if(c===a)c=(c+1)%n;C.push([a,b,c])}
  let r=Array(n).fill(1);const rs=[r];for(let j=0;j<x+2;j++){r=step(C,x,r);rs.push(r)}
  assert(fixed(C,x,r));for(let j=0;j<rs.length;j++){assert(eq(rs[j],r.map(v=>Math.min(v,j+1))));directional++}
  if(n<=4){let count=0;for(let m=0;m<(x+1)**n;m++){let q=m,v=[];for(let i=0;i<n;i++){v.push(q%(x+1)+1);q=Math.floor(q/(x+1))}if(fixed(C,x,v)){count++;assert(eq(v,r))}}assert(count===1);fixedPoints++}
  const V=3+rnd(8),facts=Array.from({length:V},()=>rnd(4)===0),rules=[];for(let i=0;i<15;i++)rules.push([[rnd(V),rnd(V)],rnd(V)]);
  const d=facts.map(f=>f?0:-1);for(let round=1;round<=V+1;round++){let add=new Set;for(const [bs,h] of rules)if(d[h]===-1&&bs.every(b=>d[b]>=0))add.add(h);for(const h of add)d[h]=round}
  function valid(a){let w=facts.map(f=>f?0:-1);for(const [bs,h] of rules)if(bs.every(b=>a[b]>=0)){const z=1+Math.max(...bs.map(b=>a[b]));if(w[h]===-1||w[h]>z)w[h]=z}return eq(a,w)}
  assert(valid(d));horn++;for(let i=0;i<V;i++){let z=d.slice();z[i]=z[i]===-1?0:-1;assert(!valid(z));mutations++}
 }
 return {directional,fixedPoints,horn,mutations}
}
console.log(JSON.stringify(checker()));
