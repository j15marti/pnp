// Dense-linear observation barrier: finite Fourier and adaptive tests.
const assert=require('node:assert/strict');
let seed=481516, rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
function weight(x){let p=0;while(x){p++;x&=x-1;}return p;}
function mul(a,b,m,poly){let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&(1<<m))a^=poly;}return v;}
let counts={codeCharacters:0,noiseCharacters:0,affineFibers:0,adaptiveTrees:0};
for(const [m,poly,q] of [[2,7,2],[3,11,2],[3,11,3],[3,11,4]]){
 const D=1<<m,U=1<<D, coeffs=D**q, code=Array(U).fill(0);
 for(let z=0;z<coeffs;z++){
  let a=z,cs=[];for(let j=0;j<q;j++){cs.push(a%D);a=Math.floor(a/D);}
  let tab=0;for(let x=0;x<D;x++){let v=0;for(let j=q-1;j>=0;j--)v=mul(v,x,m,poly)^cs[j];tab|=(v&1)<<x;}code[tab]++;
 }
 // Noise p=1/4, integer numerator denominator 4^D.
 const noise=Array.from({length:U},(_,x)=>3**(D-weight(x)));
 const dist=Array(U).fill(0);
 for(let x=0;x<U;x++)for(let y=0;y<U;y++)dist[x^y]+=code[x]*noise[y];
 const den=coeffs*4**D;
 assert.equal(dist.reduce((a,b)=>a+b,0),den);
 for(let v=1;v<U;v++){
  let bc=0,bz=0;for(let x=0;x<U;x++){const sg=parity(x&v)?-1:1;bc+=sg*code[x];bz+=sg*dist[x];}
  assert.ok(bc===0||bc===coeffs);if(weight(v)<=q)assert.equal(bc,0);
  assert.equal(bz,bc*2**weight(v)*4**(D-weight(v)));counts.codeCharacters++;
  assert.ok(Math.abs(bz/den)<=2**(-q)+1e-12);counts.noiseCharacters++;
 }
 for(let j=0;j<500;j++){
  const b=1+Math.floor(rnd()*4), masks=Array.from({length:b},()=>Math.floor(rnd()*U)), target=Math.floor(rnd()*(1<<b));
  let num=0,uniform=0;for(let x=0;x<U;x++){let a=0;for(let i=0;i<b;i++)a|=parity(x&masks[i])<<i;if(a===target){num+=dist[x];uniform++;}}
  assert.ok(Math.abs(num/den-uniform/U)<=2**(-q)+1e-12);counts.affineFibers++;
  const tree=Array.from({length:(1<<b)-1},()=>Math.floor(rnd()*U)), p=Array(1<<b).fill(0),u=p.slice();
  for(let x=0;x<U;x++){let at=0;for(let i=0;i<b;i++)at=2*at+1+parity(x&tree[at]);let leaf=at-((1<<b)-1);p[leaf]+=dist[x];u[leaf]++;}
  let tv=p.reduce((a,v,i)=>a+Math.abs(v/den-u[i]/U),0)/2;
  assert.ok(tv<=2**(b-1-q)+1e-12);counts.adaptiveTrees++;
 }
}
console.log(JSON.stringify(counts));
