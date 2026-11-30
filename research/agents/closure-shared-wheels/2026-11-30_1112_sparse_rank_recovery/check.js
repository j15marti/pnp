function run(){
const assert=(c,m)=>{if(!c)throw Error(m)};
const bit=i=>1n<<BigInt(i);
const pc=x=>{let c=0;while(x){x&=x-1n;c++}return c};
const par=x=>pc(x)&1;
const ids=(x,m)=>{let a=[];for(let i=0;i<m;i++)if(x&bit(i))a.push(i);return a};
const stat={acquisitionSets:0,branchNodes:0,connectedSets:0,localEvaluations:0,logPolynomials:0,referenceWords:0,syndromeTrials:0,comparisons:0};
const zero=t=>Array(t+1).fill(0n);
const add=(a,b,s=1n,off=0)=>{for(let j=0;j+off<a.length&&j<b.length;j++)a[j+off]+=s*b[j]};
function rank(v){let d=new Map();for(let x of v){while(x){let p=x.toString(2).length-1;if(d.has(p))x^=d.get(p);else{d.set(p,x);break}}}return d.size}
function strict(F,n){let ct=Array.from({length:n},()=>[0,0]),k=new Set;for(let c of F){assert(new Set(c.map(Math.abs)).size===3,"arity");let key=c.slice().sort((a,b)=>a-b).join();assert(!k.has(key),"duplicate");k.add(key);for(let l of c)ct[Math.abs(l)-1][+(l<0)]++}assert(ct.every(z=>z[0]===2&&z[1]===2),"balance")}
const rows=F=>F.map(c=>c.reduce((x,l)=>x|bit(Math.abs(l)-1),0n));
function acquisition(A,n,a){const m=A.length,inc=Array.from({length:n},(_,i)=>A.flatMap((z,j)=>z&bit(i)?[j]:[])),adj=A.map((z,j)=>A.flatMap((w,k)=>k!==j&&(z&w)?[k]:[]));let B=[];
for(let i=0;i<n;i++){let layer=new Map(inc[i].map(j=>[bit(j),A[j]])),found=0n;
for(let d=1;d<=a&&layer.size;d++){for(let [s,x] of layer){stat.acquisitionSets++;if(x===bit(i)){found=s;break}}if(found||d===a)break;let next=new Map;for(let [s,x] of layer)for(let j of ids(s,m))for(let k of adj[j])if(!(s&bit(k))){let t=s|bit(k);if(!next.has(t))next.set(t,x^A[k])}layer=next}
B.push(found)}return B}
function checkLocal(preds,base,free,M,t,G,rhs){
let out=zero(t);
function visit(x,avail,L,shift){
stat.branchNodes++;
let bad=preds.find(p=>{stat.localEvaluations++;return !p.test(x)});
if(bad){if(!L)return;let choices=ids(bad.scope&avail,M),left=avail;for(let i of choices){left^=bit(i);visit(x|bit(i),left,L-1,shift+1)}return}
let freeIds=ids(avail,M),adj=Array(M).fill(0n);
for(let p of preds){let s=p.scope&avail;for(let i of ids(s,M))adj[i]|=s^bit(i)}
let layers=[];if(L){let layer=new Set(freeIds.map(bit));for(let d=1;d<=L&&layer.size;d++){layers.push(layer);stat.connectedSets+=layer.size;if(d===L)break;let next=new Set;for(let s of layer){let nb=0n;for(let i of ids(s,M))nb|=adj[i];for(let j of ids(nb&~s,M))next.add(s|bit(j))}layer=next}}
const target=rhs^G.reduce((v,g,j)=>v|(par(g&x)<<j),0);
let total=zero(L);
for(let chi=0;chi<(1<<G.length);chi++){let signMask=G.reduce((v,g,j)=>chi>>j&1?v^g:v,0n),D=zero(L),cache=new Map;
function logder(S){if(cache.has(S))return cache.get(S);let P=zero(L);for(let T=S;;T=(T-1n)&S){let ok=preds.every(p=>{stat.localEvaluations++;return p.test(x|T)});if(ok)P[pc(T)]+=par(T&signMask)?-1n:1n;if(!T)break}
assert(P[0]===1n,"baseline");let d=zero(L);for(let j=1;j<=L;j++){d[j]=BigInt(j)*P[j];for(let k=1;k<j;k++)d[j]-=d[k]*P[j-k]}cache.set(S,d);stat.logPolynomials++;return d}
for(let layer of layers)for(let U of layer){for(let S=U;;S=(S-1n)&U){add(D,logder(S),((pc(U)-pc(S))&1)?-1n:1n);if(!S)break}}
let P=zero(L);P[0]=1n;for(let d=1;d<=L;d++){let v=0n;for(let i=1;i<=d;i++)v+=D[i]*P[d-i];assert(v%BigInt(d)===0n,"integral");P[d]=v/BigInt(d)}add(total,P,par(BigInt(chi&target))?-1n:1n)}
let den=1n<<BigInt(G.length);for(let d=0;d<=L;d++){assert(total[d]%den===0n&&total[d]>=0n,"Fourier");out[shift+d]+=total[d]/den}
}
visit(base,free,t,0);return out
}
function model(F,n,B,t,guards,rhs){
let A=rows(F),M=A.length,b=F.reduce((v,c,j)=>v|((c.filter(l=>l<0).length%2===0)?bit(j):0n),0n);
let R=B.map((s,i)=>ids(s,M).reduce((x,j)=>x^A[j],bit(i)));
let exceptional=R.flatMap((r,i)=>r?[i]:[]);assert(exceptional.every(i=>R[i]===bit(i)),"diagonal residual expected");
let base=B.reduce((x,v,i)=>x|(par(v&b)?bit(i):0n),0n),out=zero(t);
let G=guards.map(g=>ids(g,n).reduce((x,i)=>x^B[i],0n));
for(let c=0;c<2**exceptional.length;c++){
let x0=base^exceptional.reduce((x,i,j)=>x|(c>>j&1?bit(i):0n),0n);
const at=(i,s)=>par(B[i]&s)^ +(!!(x0&bit(i)));
let preds=[];
for(let j=0;j<M;j++){let ix=ids(A[j],n),scope=ix.reduce((s,i)=>s^B[i],bit(j)),val=par(A[j]&x0)^ +(!!(b&bit(j)));preds.push({scope,test:s=>par(scope&s)===val});let scope2=ix.reduce((s,i)=>s|B[i],0n);preds.push({scope:scope2,test:s=>F[j].some(l=>at(Math.abs(l)-1,s)!==+(l<0))})}
let rr=rhs^guards.reduce((v,g,j)=>v|(par(g&x0)<<j),0);
add(out,checkLocal(preds,0n,(1n<<BigInt(M))-1n,M,t,G,rr))
}return out
}
const base=[[-1,6,4],[-2,4,5],[-3,2,1],[-4,3,6],[-5,1,3],[-6,5,2],[-5,-4,-2],[-1,-3,-6]];
function chain(b){let F=[];for(let j=0;j<b;j++)for(let c of base)F.push(c.map(l=>Math.sign(l)*(Math.abs(l)+6*j)));for(let j=0;j+1<b;j++){let a=8*j+1,z=8*(j+1);[F[a][1],F[z][1]]=[F[z][1],F[a][1]]}return F}
function reference(F,n,B,t,guards,rhs){
let A=rows(F),b=F.reduce((v,c,j)=>v|(c.filter(l=>l<0).length%2===0?bit(j):0n),0n),out=zero(t),M=F.length;
function evalx(x){if(guards.some((g,j)=>par(g&x)!==(rhs>>j&1)))return;let s=A.reduce((w,a,j)=>w^(par(a&x)?bit(j):0n),b),w=pc(s);if(w>t)return;if(F.every(c=>c.some(l=>+(!!(x&bit(Math.abs(l)-1)))!==+(l<0))))out[w]++}
if(n<=18){for(let x=0n;x<(1n<<BigInt(n));x++){stat.referenceWords++;evalx(x)}}else{
let ex=B.flatMap((z,i)=>z?[]:[i]);
function gen(s,start,left){stat.syndromeTrials++;let d=b^s;let x=B.reduce((v,z,i)=>v|(par(z&d)?bit(i):0n),0n);
for(let c=0;c<2**ex.length;c++){let xx=x|ex.reduce((v,i,j)=>v|(c>>j&1?bit(i):0n),0n);if(A.every((a,j)=>par(a&xx)===+(!!(d&bit(j)))))evalx(xx)}
if(left)for(let i=start;i<M;i++)gen(s|bit(i),i+1,left-1)}gen(0n,0,t)}
return out
}
let tests=[];
function test(F,n,t,omit,guards,rhs,label){
strict(F,n);let A=rows(F),B=acquisition(A,n,5);
let missed=B.filter(z=>!z).length;for(let i of omit)B[i]=0n;
let R=B.map((s,i)=>ids(s,F.length).reduce((x,j)=>x^A[j],bit(i)));
let q=rank(R);assert(q===B.filter(z=>!z).length,"acquisition");
let got=model(F,n,B,t,guards,rhs),want=reference(F,n,B,t,guards,rhs);assert(got.every((z,i)=>z===want[i]),"mismatch "+label);stat.comparisons++;
tests.push({label,n,m:F.length,N:8*(`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("")).length,t,missed,q,guards:guards.length,rhs,counts:got.map(String)});
}
for(let b of [1,2,4,8]){let n=6*b,F=chain(b);let g=(1n<<BigInt(n))-1n;
test(F,n,2,[],[g],0,"chain-even");
test(F,n,2,[0],[g],1,"chain-odd-with-omission");
}
for(let r of [0,1,2,3]){let F=chain(2);test(F,12,3,[0,6],[0xfffn,0x555n],r,"two-dense-guards")}
let seed=123456789;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
for(let k=0;k<12;k++){let n=6,F;for(;;){let a=Array.from({length:n},(_,i)=>[i+1,i+1,-i-1,-i-1]).flat();for(let j=a.length-1;j>0;j--){let p=rnd(j+1);[a[j],a[p]]=[a[p],a[j]]}F=Array.from({length:8},(_,i)=>a.slice(3*i,3*i+3));if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join())).size===8)break}
test(F,n,3,[],[63n,21n],k%4,"random")}
return{stat,tests}
}
console.log(JSON.stringify(run(),null,2));
