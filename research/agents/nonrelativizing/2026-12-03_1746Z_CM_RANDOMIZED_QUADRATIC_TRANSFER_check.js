// RQC-1 finite controls. Node >=18: node this_file.js
// Tests exact Hankel/convolution identity and finite query-boundary width bound.
// Not a SAT solver benchmark or proof of the published branching-program bound.
const assert=(b)=>{if(!b)throw Error("assertion failed")};
let seed=123456789;function rng(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m}
const mod=(x,p)=>((x%p)+p)%p;
function pow(a,b,p){let r=1;while(b){if(b%2)r=r*a%p;a=a*a%p;b=Math.floor(b/2)}return r}
function prime(p){if(p<2)return false;for(let i=2;i*i<=p;i++)if(p%i===0)return false;return true}
function ntt(a,p,r){if(a.length===1)return a.slice();const e=ntt(a.filter((_,i)=>i%2===0),p,r*r%p),o=ntt(a.filter((_,i)=>i%2===1),p,r*r%p);let out=[],w=1;for(let j=0;j<e.length;j++){let z=w*o[j]%p;out[j]=mod(e[j]+z,p);out[j+e.length]=mod(e[j]-z,p);w=w*r%p}return out}
let conv=0,quad=0,prog=0,layers=0;
for(const n of [2,4,8,16,32,64,128]){
 const m=2*n;let p=m+1;while(!prime(p))p+=m;let r=2;while(!(pow(r,m,p)===1&&pow(r,m/2,p)!==1))r++;
 for(let z=0;z<100;z++){
  let x=Array.from({length:n},()=>rng(p)),y=Array.from({length:2*n-1},()=>rng(p));
  let a=ntt(x.concat(Array(n).fill(0)),p,r),b=ntt(a.map(t=>t*t%p),p,pow(r,p-2,p)).map(t=>t*pow(m,p-2,p)%p);
  let slow=Array(m).fill(0),q=0,d=0,f=0;
  for(let i=0;i<n;i++){d=mod(d+y[2*i]*x[i]*x[i],p);for(let j=0;j<n;j++){slow[i+j]=mod(slow[i+j]+x[i]*x[j],p);if(i>j)q=mod(q+y[i+j]*x[i]*x[j],p)}}
  for(let i=0;i<m;i++){assert(b[i]===slow[i]);conv++}
  for(let i=0;i<2*n-1;i++)f=mod(f+b[i]*y[i],p);
  assert(mod((f-d)*pow(2,p-2,p),p)===q);quad++;
 }
}
// Deterministic adaptive binary-input programs with arbitrary variable length
// state encodings: each layer maps state id to distinct binary strings by length.
// Enumerate all inputs, compute true maximum cumulative serialized state length,
// and check the recent-cheap-state bound on reachable width for all j.
for(let z=0;z<250;z++){
 let n=3+rng(5),Q=3+rng(10),W=2+rng(25);
 const codes=Array.from({length:Q+1},()=>Array.from({length:W},(_,i)=>i.toString(2).padStart(Math.ceil(Math.log2(W))+rng(7),"0")));
 // Distinct binary values imply injective even with leading zero padding.
 let rules=Array.from({length:Q},()=>Array.from({length:W},()=>[rng(n),rng(W),rng(W)]));
 let paths=[],sets=Array.from({length:Q+1},()=>new Set());let C=0;
 for(let x=0;x<2**n;x++){let id=0,path=[id];for(let t=0;t<Q;t++){let [a,u,v]=rules[t][id];id=(x>>a&1)?v:u;path.push(id)}paths.push(path);let c=0;for(let t=0;t<=Q;t++){c+=codes[t][path[t]].length;sets[t].add(path[t])}C=Math.max(C,c)}
 for(let t=0;t<=Q;t++){assert(sets[t].size<=2**t);for(let j=0;j<=t;j++){let b=Math.floor(C/(j+1));assert(sets[t].size<=(j+1)*2**(b+1+j));layers++}}prog++;
}
console.log(JSON.stringify({convolutionCoefficientChecks:conv,quadraticChecks:quad,programs:prog,widthChecks:layers,failures:0}));
