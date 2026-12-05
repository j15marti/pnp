// Run with node. Seed 2026120508; finite exact integer checks, not asymptotic benchmark.
function check(){
let seed=2026120508, R=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}, cnt={cases:0,coordinates:0,pairs:0,scalarProducts:0,butterflies:0,positive:0,empty:0,nonzeroD:0,nonzeroK:0,rectangular:0};
const span=b=>b.reduce((s,v)=>s.concat(s.map(x=>x^v)),[0]), extend=(b,v)=>{let x=v;for(let y of b)x=Math.min(x,x^y);if(x){b.push(x);b.sort((a,b)=>b-a);return true}return false}, basis=vs=>{let b=[];for(let v of vs)extend(b,v);return b}, inter=(a,b)=>{let s=new Set(span(b));return basis(span(a).filter(x=>s.has(x)))}, comp=(a,b)=>{let t=basis(b);return a.filter(x=>extend(t,x))}, xor=(b,i)=>b.reduce((x,v,j)=>x^((i>>j&1)?v:0),0);
function fw(a){a=a.slice();for(let h=1;h<a.length;h*=2)for(let i=0;i<a.length;i+=2*h)for(let j=i;j<i+h;j++){let x=a[j],y=a[j+h];a[j]=x+y;a[j+h]=x-y;cnt.butterflies++}return a}
function mm(A,B){let n=A.length;if(n===1){cnt.scalarProducts++;return [[A[0][0]*B[0][0]]]}let h=n/2, q=(M,i,j)=>M.slice(i*h,(i+1)*h).map(r=>r.slice(j*h,(j+1)*h)), add=(X,Y,s=1)=>X.map((r,i)=>r.map((v,j)=>v+s*Y[i][j])),[a,b,c,d]=[q(A,0,0),q(A,0,1),q(A,1,0),q(A,1,1)],[e,f,g,h0]=[q(B,0,0),q(B,0,1),q(B,1,0),q(B,1,1)], p=mm(add(a,d),add(e,h0)),q0=mm(add(c,d),e),r=mm(a,add(f,h0,-1)),s=mm(d,add(g,e,-1)),t=mm(add(a,b),h0),u=mm(add(c,a,-1),add(e,f)),v=mm(add(b,d,-1),add(g,h0)), X=add(add(add(p,s),t,-1),v),Y=add(r,t),Z=add(q0,s),W=add(add(add(p,q0,-1),r),u);return X.map((row,i)=>row.concat(Y[i])).concat(Z.map((row,i)=>row.concat(W[i])))}
function rect(A,B){let m=A.length,n=B.length,p=B[0].length,h=Math.min(m,n,p),C=Array.from({length:m},()=>Array(p).fill(0));for(let i=0;i<m;i+=h)for(let j=0;j<p;j+=h)for(let k=0;k<n;k+=h){let X=A.slice(i,i+h).map(r=>r.slice(k,k+h)),Y=B.slice(k,k+h).map(r=>r.slice(j,j+h)),Z=mm(X,Y);for(let a=0;a<h;a++)for(let b=0;b<h;b++)C[i+a][j+b]+=Z[a][b]}return C}
for(let trial=0;trial<1200;trial++){
let r=1+R(8),mask=(1<<r)-1, V=Array.from({length:3},()=>basis(Array.from({length:R(r+2)},()=>R(1<<r)))),[S1,S2,S3]=V.map(span),set3=new Set(S3);
let K=inter(inter(V[0],V[1]),V[2]),A=comp(inter(V[0],V[1]),K),B=comp(inter(V[0],V[2]),K),C=comp(inter(V[1],V[2]),K);
let pair=[...A.map(x=>x|(x<<r)),...B,...C.map(x=>x<<r),...K,...K.map(x=>x<<r)];
let H=[];for(let x of S1)for(let y of S2)if(set3.has(x^y))H.push(x|(y<<r));let D=comp(basis(H),pair);
let a=A.length,b=B.length,c=C.length,d=D.length,k=K.length, w=[a+b+d+k,a+c+d+k,b+c+d+k],sz=1<<k;
if(H.length!==2**(a+b+c+d+2*k))throw Error('kernel dimension');
if(d)cnt.nonzeroD++;if(k)cnt.nonzeroK++;if(a!==b||b!==c)cnt.rectangular++;
let offsets=V.map((v,i)=>span(v)[R(1<<v.length)]),target=offsets[0]^offsets[1]^offsets[2], F=new Set(S1.filter(()=>R(2)).map(x=>x^offsets[0])),G=new Set(S2.filter(()=>R(2)).map(x=>x^offsets[1])), expected=new Map();
for(let x of F)for(let y of G){cnt.pairs++;let z=x^y^target;if(set3.has(z^offsets[2]))expected.set(z,(expected.get(z)||0)+1)}
let actual=new Map(),seen1=new Set(),seen2=new Set(),seen3=new Set();
for(let t=0;t<1<<d;t++){let dt=xor(D,t),t1=dt&mask,t2=dt>>r, L=Array.from({length:1<<b},(_,j)=>Array.from({length:1<<a},(_,i)=>fw(Array.from({length:sz},(_,x)=>{let v=offsets[0]^xor(A,i)^xor(B,j)^t1^xor(K,x);seen1.add(v);return +F.has(v)})))), M=Array.from({length:1<<a},(_,i)=>Array.from({length:1<<c},(_,j)=>fw(Array.from({length:sz},(_,x)=>{let v=offsets[1]^xor(A,i)^xor(C,j)^t2^xor(K,x);seen2.add(v);return +G.has(v)})))), Q=Array.from({length:1<<b},()=>Array.from({length:1<<c},()=>[]));
for(let f=0;f<sz;f++){let P=rect(L.map(row=>row.map(v=>v[f])),M.map(row=>row.map(v=>v[f])));P.forEach((row,i)=>row.forEach((v,j)=>Q[i][j].push(v)))}
for(let i=0;i<1<<b;i++)for(let j=0;j<1<<c;j++)fw(Q[i][j]).forEach((v,z)=>{if(v<0||v%sz)throw Error('count');let out=offsets[2]^xor(B,i)^xor(C,j)^t1^t2^xor(K,z);if(seen3.has(out))throw Error('duplicate');seen3.add(out);if(v)actual.set(out,v/sz);cnt.coordinates++});
}
if(seen1.size!==2**w[0]||seen2.size!==2**w[1]||seen3.size!==2**w[2]||actual.size!==expected.size||[...expected].some(([x,v])=>actual.get(x)!==v))throw Error('join mismatch '+trial);
cnt.cases++; if(actual.size)cnt.positive++;else cnt.empty++;
}
return cnt}
console.log(JSON.stringify(check(),null,2));
