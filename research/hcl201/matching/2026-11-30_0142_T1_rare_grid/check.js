// Independent factor-count checker. No 15-bit exhaustive assignment scan.
const assert=require('node:assert/strict');
const bits=n=>Array.from({length:2**n},(_,j)=>Array.from({length:n},(_,i)=>(j>>i)&1));
const words=bits(3);
function local(l,z,deleted){
 const [p,q,r]=l,[a,b,c]=z;
 const clauses=[[p,1-a,b],[q,1-b,c],[r,a,1-c],[a,b,c],[1-a,1-b,1-c]];
 return clauses.every((row,i)=>(deleted&&i===3)||row.some(Boolean));
}
function count(sw){
 const T=Object.fromEntries(words.map(w=>[w.join(''),0]));
 for(const [x,y,z] of words){
  const ports=[[sw?1-x:x,y,y],[x,1-y,1-y],[sw?x:1-x,z,z],[1-x,1-z,1-z]];
  const weight=ports.slice(1).map(l=>words.filter(w=>local(l,w,false)).length).reduce((a,b)=>a*b,1);
  for(const w of words)if(local(ports[0],w,true))T[w.join('')]+=weight;
 }
 return T;
}
const H=count(false),V=count(true);
assert.equal(H['000'],96);assert.equal(Object.entries(H).filter(([k,v])=>k!=='000').reduce((s,[k,v])=>s+v,0),0);
assert.deepEqual(V,{'000':96,'100':32,'010':16,'110':16,'001':16,'101':32,'011':16,'111':0});
let a=0,b=0;for(const [k,v] of Object.entries(V))if(k[1]==='1'||k[2]==='1'){a+=v;if(k[0]==='1')b+=v;}
assert.equal(a,96);assert.equal(b,48);assert.equal(H['000']*(a+b),13824);
console.log(JSON.stringify({H,V,a,b,satCount:H['000']*(a+b)}));
