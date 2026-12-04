// HCC-1 / HCC-2 independent checker. No external dependencies.
function tree(d,qs,bits){
  const g=2**(d+1)-1,n=2*g+2**(d+1),cs=[];
  for(let i=1;i<=g;i++) for(let h=0;h<2;h++){
    const a=2*(i-1)+h;
    if(i>=2**d){if(!bits[i-2**d]){let b=2*g+2*(i-2**d);cs.push([a,b,b+1]);}}
    else {let l=4*i-2,r=4*i; if(qs[Math.floor(Math.log2(i))])cs.push([a,l,l+1],[a,r,r+1]);else cs.push([a,l,r]);}
  } return [n,cs];
}
function truth(q,b){let a=b.slice();for(let i=q.length-1;i>=0;i--){let z=[];for(let j=0;j<a.length;j+=2)z.push(q[i]?a[j]&&a[j+1]:a[j]||a[j+1]);a=z;}return a[0];}
function ranks(n,cs,cap){let r=Array(n).fill(1);for(let t=0;t<cap;t++){let z=r.slice();for(let [a,b,c] of cs)z[a]=Math.max(z[a],Math.min(cap,1+Math.min(r[b],r[c])));r=z;}return r;}
function sat(n,cs,x){for(let a=0;a<x**n;a++){let v=[],q=a;for(let i=0;i<n;i++){v.push(q%x+1);q=Math.floor(q/x);}if(cs.every(([a,b,c])=>v[a]>v[b]||v[a]>v[c]))return true;}return false;}
function lower(r,cs,x){return r.every((z,v)=>z===1||cs.some(([a,b,c])=>a===v&&Math.min(r[b],r[c])>=z-1))&&r.every(z=>Number.isInteger(z)&&z>=1&&z<=x+1)&&r.includes(x+1);}
function bits(m,n){return Array.from({length:n},(_,i)=>Boolean((m>>i)&1));}
let trees=0,controls=0,certs=0;
for(let d=1;d<=3;d++)for(let q=0;q<2**d;q++)for(let b=0;b<2**(2**d);b++){
  const qs=bits(q,d),bb=bits(b,2**d),[n,cs]=tree(d,qs,bb),r=ranks(n,cs,d+2),h=d+1+Number(!truth(qs,bb));
  if(Math.max(...r)!==h||r[0]!==h)throw Error('tree');
  if(h===d+2&&!lower(r,cs,d+1))throw Error('certificate');
  trees++;
}
let seed=20261204;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
for(let t=0;t<500;t++){
  let n=3+rng(3),x=1+rng(3),cs=[];
  for(let j=0;j<1+rng(12);j++){let a=rng(n),b=(a+1+rng(n-1))%n,c=rng(n);while(c===a||c===b)c=(c+1)%n;cs.push([a,b,c]);}
  let expected=sat(n,cs,x),r=ranks(n,cs,x+1);
  if(expected===r.includes(x+1))throw Error('bounded satisfiability');
  if(!expected){if(!lower(r,cs,x))throw Error('lower certificate');certs++;}
  controls++;
}
console.log({trees,controls,certs,discrepancies:0});