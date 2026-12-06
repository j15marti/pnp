// ATC-M49-TDS finite checker. Run with node.
let checks=0;
function ok(b){checks++;if(!b)throw Error("assertion "+checks);}
function verify(U,V,H,L){
 const bad=U.map((v,i)=>v!==V[i]||v!==H[i]);
 const t=bad.filter(Boolean).length;
 for(let j=0;j<=L;j++){
  if(j){ok(U[j]<=U[j-1]&&V[j]<=V[j-1]&&H[j]<=H[j-1]);
   ok((j%2?V[j]<V[j-1]:U[j]<U[j-1]));}
  for(const z of [U[j],V[j],H[j]])ok(Math.abs(z-(L-j))<=t);
 }
 ok(H[L]<=t);
}
function seqs(L,kind){
 let out=[];
 function rec(s){if(s.length===L+1){out.push(s);return;}
  let j=s.length,cap=j?s[j-1]:L;
  if(j&&((kind===0&&j%2===0)||(kind===1&&j%2===1)))cap--;
  for(let v=0;v<=cap;v++)rec(s.concat(v));
 }rec([]);return out;
}
for(const L of [1,3])for(const u of seqs(L,0))for(const v of seqs(L,1))for(const h of seqs(L,2))verify(u,v,h,L);
let seed=20261206;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
function sample(L,kind){let d=Array.from({length:L},(_,i)=>((kind===0&&(i+1)%2===0)||(kind===1&&(i+1)%2===1))?1:0);
 let slack=L-d.reduce((a,b)=>a+b,0);let start=L;
 for(let k=0;k<slack;k++){let i=rand(L+2);if(i===L)start--;else if(i<L)d[i]++;}
 let a=[start];for(const x of d)a.push(a[a.length-1]-x);return a;}
for(const L of [7,15,31,63])for(let i=0;i<2500;i++)verify(sample(L,0),sample(L,1),sample(L,2),L);
// Tight endpoint inequality for every t <= L: common descent, then payload stays at t.
for(const L of [1,3,7,15,31,63])for(let t=0;t<=L;t++){
 let u=[L],v=[L],h=[L];
 for(let j=1;j<=L;j++){let common=j<=L-t;u.push(u[j-1]-(common||j%2===0?1:0));v.push(v[j-1]-(common||j%2===1?1:0));h.push(Math.max(t,L-j));}
 verify(u,v,h,L);ok(h[L]===t&&u.filter((z,i)=>z!==v[i]||z!==h[i]).length===t);
}
// Check exact hypergeometric interval success bound via integer numerators.
function B(n,k){if(k<0||k>n)return 0n;let v=1n;for(let i=1;i<=k;i++)v=v*BigInt(n-i+1)/BigInt(i);return v;}
for(let L=1;L<=21;L++)for(let q=0;q<=L;q++)for(let t=0;t<=L;t++){
 let den=B(L,q),sum=0n;
 for(let j=0;j<=q;j++){let best=0n;
  for(let center=0;center<=L;center++){let num=0n;
   for(let k=Math.max(0,center-t);k<=Math.min(L,center+t);k++)num+=B(k,j)*B(L-k,q-j);
   if(num>best)best=num;
  }sum+=best;
 }ok(sum<=BigInt(Math.min(L+1,(q+1)*(2*t+1)))*den);
}
console.log(checks+" assertions passed");
