function run(){
const A=(x,msg)=>{if(!x)throw Error(msg)},bit=i=>1n<<BigInt(i),zero=n=>Array(n).fill(0n);
const metrics={rowInsert:0,rowXor:0,reduceXor:0,subsetNodes:0,signedUpdates:0,bruteWords:0,literalChecks:0,failedCap:0,maxLiveBasisRows:0};
function ins(B,m,b){metrics.rowInsert++;let z=m*2n+BigInt(b);while(z>>1n){let v=(z>>1n)&-(z>>1n),i=v.toString(2).length-1;if(B[i]){z^=B[i];metrics.rowXor++}else{B[i]=z;return true}}return z===0n}
function reduce(B,m){let z=m*2n,f=0n;while(z>>1n){let v=(z>>1n)&-(z>>1n),i=v.toString(2).length-1;if(B[i]){z^=B[i];metrics.reduceXor++}else{f|=v;z^=v*2n}}return [f,Number(z&1n)]}
const rank=B=>B.filter(x=>x).length;
const lit=(l,x)=>Number(Boolean(x&bit(Math.abs(l)-1)))^+(l<0);
function info(F,x){let y=[],E=0;for(const c of F){let j=c.reduce((s,l)=>{metrics.literalChecks++;return s+lit(l,x)},0);y.push(1-j%2);E+=+(j===0)}return {y,E}}
function strict(F,n){let d=Array.from({length:n},()=>[0,0]),seen=new Set();for(const c of F){A(c.length===3&&new Set(c.map(Math.abs)).size===3,"distinct");let k=c.slice().sort((a,b)=>a-b).join();A(!seen.has(k),"duplicate");seen.add(k);for(const l of c)d[Math.abs(l)-1][+(l<0)]++}A(d.every(x=>x[0]===2&&x[1]===2),"balance")}
function fiber(F,n,y,g=[],capT=12,unary=true){
let B=zero(n),even=[];for(let j=0;j<F.length;j++){let c=F[j],m=c.reduce((s,l)=>s|bit(Math.abs(l)-1),0n),b=1^y[j]^(c.filter(l=>l<0).length%2);if(!ins(B,m,b))return {status:"DONE",infeasible:true};if(y[j])even.push(c)}
for(const [v,b] of g)if(!ins(B,bit(v),b))return {status:"DONE",infeasible:true};
let t=even.length,d=n-rank(B),obs=zero(n);for(const c of even)for(const l of c){let [m]=reduce(B,bit(Math.abs(l)-1));A(ins(obs,m,0),"obs")}
let rho=rank(obs);
if(t>capT){metrics.failedCap++;return {status:"UNKNOWN",t,d,rho}}
let W=unary?1+2*n:1,ans=Array.from({length:t+1},()=>zero(W)),choose=Array.from({length:t+1},()=>zero(t+1));choose[0][0]=1n;for(let i=1;i<=t;i++){choose[i][0]=1n;for(let j=1;j<=i;j++)choose[i][j]=choose[i-1][j-1]+choose[i-1][j]}
function visit(i,s,C){
metrics.subsetNodes++;metrics.maxLiveBasisRows=Math.max(metrics.maxLiveBasisRows,rank(C)*(i+1));
if(i===t){let q=1n<<BigInt(n-rank(C)),vec=[q];if(unary)for(let v=0;v<n;v++){let [m,b]=reduce(C,bit(v));vec.push(m?q/2n:b===0?q:0n,m?q/2n:b===1?q:0n)}
for(let e=0;e<=s;e++){let z=choose[s][e]*((s-e)%2?-1n:1n);for(let j=0;j<W;j++){ans[e][j]+=z*vec[j];metrics.signedUpdates++}}return}
visit(i+1,s,C);
let D=C.slice();let ok=true;for(const l of even[i])if(!ins(D,bit(Math.abs(l)-1),+(l<0))){ok=false;break}
if(ok)visit(i+1,s+1,D)
}
visit(0,0,B);
A(ans.every(a=>a.every(v=>v>=0n)),"negative final");
let total=ans.reduce((s,a)=>s+a[0],0n);A(total===(1n<<BigInt(d)),"fiber mass");
let factor=1n<<BigInt(d-rho);A(ans.every(a=>a[0]%factor===0n),"rank divisibility");
if(unary)for(let e=0;e<=t;e++)for(let v=0;v<n;v++)A(ans[e][1+2*v]+ans[e][2+2*v]===ans[e][0],"unary total");
return {status:"DONE",t,d,rho,ans}
}
function brute(F,n,y,g=[]){let t=y.reduce((s,v)=>s+v,0),ans=Array.from({length:t+1},()=>zero(1+2*n));for(let z=0;z<2**n;z++){metrics.bruteWords++;let x=BigInt(z);if(g.some(([v,b])=>Number(Boolean(x&bit(v)))!==b))continue;let v=info(F,x);if(v.y.some((a,i)=>a!==y[i]))continue;ans[v.E][0]++;for(let i=0;i<n;i++)ans[v.E][1+2*i+Number(Boolean(x&bit(i)))]++}return ans}
const stringify=x=>JSON.stringify(x,(_,v)=>typeof v==="bigint"?v.toString():v);
function compare(F,n,y,g=[]){let x=fiber(F,n,y,g,14);let b=brute(F,n,y,g);if(x.infeasible)A(b.every(a=>a.every(v=>v===0n)),"infeasible mismatch");else A(x.status==="DONE"&&stringify(x.ans)===stringify(b),"brute mismatch");return x}
let seed=125786;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};let attempts=0;
function randomF(n){for(let a=0;a<20000;a++){attempts++;let z=[];for(let i=1;i<=n;i++)z.push(i,i,-i,-i);for(let i=z.length-1;i;i--){let j=rand()%(i+1);[z[i],z[j]]=[z[j],z[i]]}let F=[],seen=new Set(),ok=true;for(let i=0;i<z.length;i+=3){let c=z.slice(i,i+3),k=c.slice().sort((a,b)=>a-b).join();if(new Set(c.map(Math.abs)).size<3||seen.has(k)){ok=false;break}seen.add(k);F.push(c)}if(ok)return F}throw Error("generator")}
let small=[],cells=0;for(const n of [6,9,12])for(let k=0;k<4;k++){let F=randomF(n);strict(F,n);let x=BigInt(rand()%(2**n)),y=info(F,x).y;for(const g of [[],[[0,0]],[[0,1],[1,0]]]){let a=compare(F,n,y,g);small.push({n,t:y.reduce((s,v)=>s+v,0),guard:g,d:a.d,rho:a.rho,infeasible:!!a.infeasible});cells+=(1+2*n)*(1+y.reduce((s,v)=>s+v,0))}let v=y.slice();v[0]^=1;compare(F,n,v);cells+=(1+2*n)*(1+v.reduce((s,w)=>s+w,0))}
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
const U=[...S([1,2,2],4,5,6),...S([1,-2,-2],7,8,9),...S([-1,3,3],10,11,12),...S([-1,-3,-3],13,14,15)];
strict(U,15);let hist=zero(21),near=null,minT=999;
for(let i=0;i<32768;i++){let x=BigInt(i),v=info(U,x);hist[v.E]++;let t=v.y.reduce((s,a)=>s+a,0);if(v.E===1&&t<minT){near=x;minT=t}}
A(hist[0]===0n&&hist[1]===3072n,"U hist");
let fail=U.findIndex(c=>!c.some(l=>lit(l,near))),H;
outer:for(let a=0;a<3;a++){let l=U[fail][a];for(let j=0;j<U.length;j++)if(j!==fail&&U[j].includes(-l)){let F=U.map(c=>c.slice());F[fail][a]=-l;F[j][F[j].indexOf(-l)]=l;if(info(F,near).E===0){H=F;break outer}}}
A(H,"paired");strict(H,15);
let pair=[];for(const [label,F] of [["UNSAT",U],["SAT",H]]){let y=info(F,near).y,a=compare(F,15,y);cells+=(1+30)*(1+a.t);pair.push({label,n:15,t:a.t,d:a.d,rho:a.rho,counts:a.ans.map(v=>v[0]),guard:"EMPTY",source:"15-var seed",N:8*dimacs(F,15).length,sha256:sha256(dimacs(F,15))})}
function dimacs(F,n){return `p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("")}
function sha256(s){const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}let b=Array.from(s,c=>c.charCodeAt(0));A(b.every(x=>x<128),"ASCII");let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(len/256**j)&255);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++){let k=i+4*j;w.push((b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3])}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(H[j]+x)|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
A(sha256("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha");
let growing=[];
for(const g of [1,2,4,8,16,32,64]){let F=[];for(let i=0;i<g;i++){let a=3*i+1,b=a+1,c=a+2;F.push([a,b,c],[a,-b,-c],[-a,b,-c],[-a,-b,c])}
strict(F,3*g);let y=info(F,((1n<<BigInt(3*g))-1n)^1n).y,a=fiber(F,3*g,y,[],12,true);A(a.t===4&&a.d===2*g&&a.rho===2&&a.ans[1][0]===(1n<<BigInt(2*g)),"growing");
growing.push({n:3*g,N:8*dimacs(F,3*g).length,t:a.t,d:a.d,rho:a.rho,exactE1:a.ans[1][0],sha256:sha256(dimacs(F,3*g))})
}
const P=(a,b,c)=>[[1,a,-b],[2,b,c],[3,-a,c],[a,-b,-c],[-a,b,-c]];
let poly=[];for(let u=0;u<8;u++){let a=zero(6);for(let v=0;v<8;v++){let x=BigInt(u+8*v),q=info(P(4,5,6),x);if(!q.E)a[q.y.reduce((s,b)=>s+b,0)]++}poly.push(a.map(Number))}
A(stringify(poly)===stringify([[0,2,0,0,0,0],[1,0,2,0,0,0],[1,0,2,0,0,0],[0,2,0,2,0,0],[1,0,2,0,0,0],[0,2,0,2,0,0],[0,3,0,2,0,0],[1,0,3,0,2,0]]),"P table");
let F=[];for(let i=0;i<4;i++){let a=3*i+1,b=a+1,c=a+2;F.push([a,b,c],[a,-b,-c],[-a,b,-c],[-a,-b,c])}let failCap=fiber(F,12,info(F,0n).y,[],12);
A(failCap.status==="UNKNOWN","cap fail");
return {small,comparisons:50,cells,pair,seedU:U,seedH:H,hist,growing,poly,failCap,attempts,metrics}
}
if(require.main===module)console.log(JSON.stringify(run(),(_,v)=>typeof v==='bigint'?v.toString():v,2));
module.exports=run;
