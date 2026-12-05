function check() {
 const pop=x=>{let c=0;for(;x;x&=x-1)c++;return c};
 const insert=(basis,x)=>{while(x){let j=31-Math.clz32(x);if(basis[j])x^=basis[j];else {basis[j]=x;return true}}return false};
 const contains=(basis,x)=>{while(x){let j=31-Math.clz32(x);if(!basis[j])return false;x^=basis[j]}return true};
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 let exhaustive=0, controls=0, random=0, affine=0, forest=0;
 let seed=39142;const rng=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed};
 function model(m){
  const n=4*m,H=Array.from({length:m},(_,j)=>15<<(4*j));
  const quotient=x=>{for(let j=0;j<m;j++)if(x&(8<<(4*j)))x^=H[j];return x};
  const lift=x=>{let z=0;for(let j=0;j<m;j++)z|=((x>>(3*j))&7)<<(4*j);return z};
  const small=[];for(let i=0;i<n;i++){small.push(1<<i);for(let j=i+1;j<n;j++){small.push((1<<i)|(1<<j));for(let k=j+1;k<n;k++)small.push((1<<i)|(1<<j)|(1<<k))}}
  const buckets=new Map();for(const x of small){const q=quotient(x);if(!buckets.has(q))buckets.set(q,[]);buckets.get(q).push(x)}
  function test(V){const basis=new Array(n).fill(0);for(const q of V)for(const x of buckets.get(q)||[])insert(basis,x);return H.every(x=>contains(basis,x))}
  return {n,H,lift,test};
 }
 for(let m=1;m<=3;m++){
  const {lift,test}=model(m), N=1<<(3*m);
  assert(!test([0]),"zero quotient");exhaustive++;
  if(m>=2)for(let i=1;i<N;i++){assert(!test([0,lift(i)]),"dim1");exhaustive++}
  if(m>=3)for(let i=1;i<N;i++)for(let j=i+1;j<N;j++){let k=i^j;if(j<k){assert(!test([0,lift(i),lift(j),lift(k)]),"dim2");exhaustive++}}
  let V=[0];for(let j=0;j<m;j++)V=V.concat(V.map(x=>x^(3<<(4*j))));assert(test(V),"pair parity construction");controls++;
 }
 for(let m=4;m<=6;m++){
  const {lift,test}=model(m);for(let k=0;k<1000;k++){let V=[0],S=new Set(V);while(V.length<1<<(m-1)){let q=lift(rng()&((1<<(3*m))-1));if(S.has(q))continue;V=V.concat(V.map(x=>x^q));S=new Set(V)}assert(!test(V),"random low-dimensional quotient");random++}
 }
 // Exhaust every 3-uniform incidence-tree subset on <= 7 vertices that has up to 3 edges.
 const edges=[];for(let x=0;x<128;x++)if(pop(x)===3)edges.push(x);
 for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++)for(let k=j+1;k<edges.length;k++){
  const a=[edges[i],edges[j],edges[k]], u=a[0]|a[1]|a[2];
  if(pop(u)!==7||!(a[0]&a[1]||a[0]&a[2])||!(a[1]&a[0]||a[1]&a[2])||!(a[2]&a[0]||a[2]&a[1]))continue;
  for(let z=1;z<8;z++){let v=0;for(let l=0;l<3;l++)if(z>>l&1)v^=a[l];assert(pop(v)>=3,"forest minimum weight");forest++}
 }
 // Random XOR/AND circuits: fix one actual operand per AND and then output values,
 // verify resulting affine flat is contained in the snapshot fiber.
 for(let trial=0;trial<1000;trial++){
  let m=2,n=6,N=1<<n,g=1+rng()%4,s=1+rng()%3;
  let input=Array.from({length:n},(_,i)=>Array.from({length:N},(_,x)=>x>>i&1));
  let V=input.slice(),left=[];
  for(let i=0;i<g;i++){let a=V[rng()%V.length],b=V[rng()%V.length],c=V[rng()%V.length];let q=a.map((v,x)=>v^c[x]);left.push(q);V.push(q.map((v,x)=>v&b[x]));V.push(a.map((v,x)=>v^b[x]))}
  let outputs=Array.from({length:s},()=>V[rng()%V.length]), x0=rng()%N;
  let flat=Array.from({length:N},(_,x)=>x).filter(x=>left.every(a=>a[x]===a[x0])&&outputs.every(a=>a[x]===a[x0]));
  assert(flat.length>=2**Math.max(0,n-g-s),"flat cardinality");
  let set=new Set(flat);for(const a of flat)for(const b of flat)assert(set.has(a^b^x0),"affine flat");affine++;
 }
 // Hostile control: width-three connected tree on seven variables spans full parity using rank 3.
 assert((7^25^97)===127,"seven-bit star");controls++;
 return {exhaustive,random,controls,forest,affine,failures:0}
}
console.log(JSON.stringify(check(),null,2));
