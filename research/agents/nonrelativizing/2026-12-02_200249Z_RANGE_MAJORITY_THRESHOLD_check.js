// MTA-1 finite regression. Run: node mta_check.js
function subsets(r,l){const a=[];function rec(start,p){if(p.length===l){a.push(p);return;}for(let i=start;i<=r-(l-p.length);i++)rec(i+1,p.concat(i));}rec(0,[]);return a;}
function decode(v,b,r){const a=[];for(let i=0;i<r;i++){a.push(v%b);v=Math.floor(v/b);}return a;}
function encode(a,b){return a.reduceRight((v,x)=>v*b+x,0);}
let maps=0,tuples=0,generated=0;
for(const t of [1,2]){const n=1,Y=2**(n+t),M=2**n;for(const r of [3,5]){if(t===2&&r===5)continue;const l=(r+1)/2,S=subsets(r,l),I=2**Math.ceil(Math.log2(S.length));for(let j=0;j<Y**M;j++){const C=decode(j,Y,M),range=new Set(C),actual=new Set();for(let i=0;i<I;i++){const ss=new Set(S[i%S.length]);for(let x=0;x<M**l;x++)for(let z=0;z<Y**(r-l);z++){const u=decode(x,M,l),v=decode(z,Y,r-l);let a=0,b=0;const y=Array.from({length:r},(_,k)=>ss.has(k)?C[u[a++]]:v[b++]);actual.add(encode(y,Y));generated++;}}for(let y=0;y<Y**r;y++){const k=decode(y,Y,r).filter(x=>range.has(x)).length;if(actual.has(y)!==(k>=l))throw Error("range mismatch");tuples++;}maps++;}}}
function maj(bits){return bits.reduce((a,b)=>a+b,0)*2>bits.length?1:0;}
function recMaj(bits,r){if(bits.length===1)return bits[0];let k=bits.length/r;return maj(Array.from({length:r},(_,i)=>recMaj(bits.slice(i*k,(i+1)*k),r)));}
function topCoefficient(n,f){let c=0;for(let x=0;x<2**n;x++){let a=decode(x,2,n);c+=((n-a.reduce((u,v)=>u+v,0))%2?-1:1)*f(a);}return c;}
const coefs=[3,5,7,9].map(r=>[r,topCoefficient(r,maj)]);const tree=topCoefficient(9,a=>recMaj(a,3));if(tree!==16||coefs.some(([r,c])=>!c))throw Error("degree mismatch");
const S9=subsets(9,5).length;if(S9!==126||10-Math.ceil(Math.log2(S9))!==3)throw Error("stretch");
console.log(JSON.stringify({maps,tuples,generated,coefs,tree,discrepancies:0}));
