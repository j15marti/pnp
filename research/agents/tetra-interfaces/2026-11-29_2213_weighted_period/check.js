// Run with Node.js. Deterministic differential tests; abstract weighted response charts.
function checker(){
let seed=1948673;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n},assert=(x,m)=>{if(!x)throw Error(m)},cap=(x,K)=>x>K?K:x;
function basis(xs){let B=[];for(let x of xs){x=red(x,B);if(x){B.push(x);B.sort((a,b)=>a>b?-1:a<b?1:0)}}return B}
function red(x,B){for(const b of B)if((x^b)<x)x^=b;return x}
function span(B){let s=[0n];for(const b of B)s=s.concat(s.map(x=>x^b));return s}
function map(x,C){let z=0n;for(let i=0;i<C.length;i++)if((x>>BigInt(i))&1n)z^=C[i];return z}
function dot(x,y){let a=x&y,p=0;while(a){p^=1;a&=a-1n}return p}
function periods(T,w){let supp=[];let ops=0;for(let h=0;h<T[0].length;h++){let F=T.map(v=>v[h]);for(let step=1;step<F.length;step*=2)for(let i=0;i<F.length;i+=2*step)for(let j=0;j<step;j++){let a=F[i+j],b=F[i+j+step];F[i+j]=a+b;F[i+j+step]=a-b;ops+=2}for(let i=0;i<F.length;i++)if(F[i])supp.push(BigInt(i))}
let S=basis(supp),P=[]; // kernel of dot against S, by paired elimination
const columns=Array.from({length:w},(_,i)=>S.reduce((v,s,j)=>v|(BigInt(dot(1n<<BigInt(i),s))<<BigInt(j)),0n));
P=kernel(Array.from({length:w},(_,i)=>1n<<BigInt(i)),columns).ker;
for(const p of P)for(let x=0;x<T.length;x++)assert(T[x].every((v,j)=>v===T[x^Number(p)][j]),"period witness");
return {P,ops}}
function kernel(G,C){let piv=[],ker=[];for(let g of G){let u=map(g,C),v=g;for(let [b,a] of piv)if((u^b)<u){u^=b;v^=a}if(u){piv.push([u,v]);piv.sort((x,y)=>x[0]>y[0]?-1:x[0]<y[0]?1:0)}else ker.push(v)}return {piv,ker:basis(ker)}}
function lift(u,piv){let v=0n;for(let [b,a] of piv)if((u^b)<u){u^=b;v^=a}return {u,v}}
function quotient(T,P){return T.flatMap((v,x)=>red(BigInt(x),P)===BigInt(x)&&v.some(Boolean)?[[BigInt(x),v]]:[])}
function conv(a,b,K){return a.map((_,j)=>cap(a.slice(0,j+1).reduce((s,x,i)=>s+x*b[j-i],0n),K))}
function join(A,B,PA,PB,wA,Kcols,Lcols,K){let G=PA.concat(PB.map(x=>x<<BigInt(wA))),{piv,ker}=kernel(G,Kcols),H=basis(ker.map(x=>map(x,Lcols))),f=ker.length-H.length,out=new Map(),J=0;let groups=new Map();
for(let [s,b] of B){let y=s<<BigInt(wA),key=lift(map(y,Kcols),piv).u;if(!groups.has(key))groups.set(key,[]);groups.get(key).push([y,b])}
for(let [r,a] of A){let key=lift(map(r,Kcols),piv).u;for(let [s,b] of groups.get(key)??[]){J++;let x=r^s,g=lift(map(x,Kcols),piv);assert(!g.u,"bad match");let z=red(map(x^g.v,Lcols),H),v=conv(a,b,K).map(t=>cap(t*(1n<<BigInt(f)),K)),old=out.get(z)??v.map(()=>0n);out.set(z,old.map((t,j)=>cap(t+v[j],K)))}}
return {out,H,f,J}}
let trials=0,rows=0,brutePairs=0,joinPairs=0,walshOps=0,periodComparisons=0;for(let t=0;t<500;t++){
let wA=1+rnd(5),wB=1+rnd(5),w=wA+wB,kw=1+rnd(4),lw=1+rnd(4),K=BigInt(1+rnd(29));
function table(w){let P=basis(Array.from({length:rnd(w+1)},()=>BigInt(rnd(1<<w)))),M=new Map();return Array.from({length:1<<w},(_,x)=>{let k=red(BigInt(x),P);if(!M.has(k))M.set(k,Array.from({length:3},()=>BigInt(rnd(5))));return M.get(k)})}
let A=table(wA),B=table(wB),a=periods(A,wA),b=periods(B,wB);walshOps+=a.ops+b.ops;
for(let [T,P] of [[A,a.P],[B,b.P]])for(let y=0;y<T.length;y++){let valid=T.every((v,x)=>v.every((z,j)=>z===T[x^y][j]));assert(valid===(red(BigInt(y),P)===0n),"period completeness");periodComparisons++}
let C=Array.from({length:w},()=>BigInt(rnd(1<<kw))),L=Array.from({length:w},()=>BigInt(rnd(1<<lw))),R=join(quotient(A,a.P),quotient(B,b.P),a.P,b.P,wA,C,L,K),br=Array.from({length:1<<lw},()=>[0n,0n,0n]);
for(let x=0;x<A.length;x++)for(let y=0;y<B.length;y++){brutePairs++;let q=BigInt(x)|(BigInt(y)<<BigInt(wA));if(map(q,C))continue;let z=Number(map(q,L));for(let j=0;j<3;j++)for(let i=0;i<=j;i++)br[z][j]=cap(br[z][j]+A[x][i]*B[y][j-i],K)}
for(let i=0;i<br.length;i++){let v=R.out.get(red(BigInt(i),R.H))??[0n,0n,0n];assert(v.every((z,j)=>z===br[i][j]),"weight mismatch");rows++}trials++;joinPairs+=R.J}
let growing=[];for(let n of [8,16,32,64,128,256]){let P=Array.from({length:n},(_,i)=>1n<<BigInt(i)),C=P.concat(P),L=P.concat(P.map(()=>0n)),K=1000000n,R=join([[0n,[1n,2n,0n]]],[[0n,[3n,0n,1n]]],P,P,n,C,L,K);assert(R.H.length===n&&R.f===0&&R.J===1&&R.out.get(0n).join(",")==="3,6,1","growing shared");
let T=join([[0n,[1n,2n,0n]]],[[0n,[3n,0n,1n]]],P,P,n,C,L.map(()=>0n),K);assert(T.H.length===0&&T.f===n&&T.out.get(0n).every((z,j)=>z===cap([3n,6n,1n][j]*(1n<<BigInt(n)),K)),"fiber count");growing.push({n,representativePairs:R.J,parentPeriod:R.H.length,forgottenFiber:T.f,capped:T.out.get(0n).map(String)})}
return {trials,rows,brutePairs,joinPairs,walshOps,periodComparisons,growing};
}
console.log(JSON.stringify(checker(),null,2));
