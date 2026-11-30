const assert=(c,m)=>{if(!c)throw Error(m)};
function sha256(s){const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}let b=Array.from(s,c=>c.charCodeAt(0));assert(b.every(x=>x<128),"ASCII");let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(len/256**j)&255);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++){let k=i+4*j;w.push((b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3])}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(x+H[j])|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
function audit(sha){
const assert=(c,m)=>{if(!c)throw Error(m)},bit=i=>1n<<BigInt(i),par=x=>{let t=0;while(x){x&=x-1n;t^=1}return t};
function rank(rows){let b=new Map;for(let x of rows){while(x){let k=x.toString(2).length-1;if(b.has(k))x^=b.get(k);else{b.set(k,x);break}}}return b.size}
let base=[[-1,6,4],[-2,4,5],[-3,2,1],[-4,3,6],[-5,1,3],[-6,5,2],[-5,-4,-2],[-1,-3,-6]],fixtures=[];
for(let b of [1,2,4,8]){let F=[];for(let j=0;j<b;j++)for(let c of base)F.push(c.map(l=>Math.sign(l)*(Math.abs(l)+6*j)));for(let j=0;j+1<b;j++){let a=8*j+1,z=8*(j+1);[F[a][1],F[z][1]]=[F[z][1],F[a][1]]}let n=6*b,s=`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");fixtures.push({n,m:F.length,N:8*s.length,sha256:sha(s),evenGuardSha256:sha(JSON.stringify({v:Array.from({length:n},(_,i)=>i+1),rhs:0})),oddGuardSha256:sha(JSON.stringify({v:Array.from({length:n},(_,i)=>i+1),rhs:1}))})}
let seed=159723,trial=0,words=0,bounds=0,labels=0;
const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
for(let k=0;k<120;k++){
let n=6,F;if(k%2===0)F=base;else{for(;;){let a=Array.from({length:n},(_,i)=>[i+1,i+1,-i-1,-i-1]).flat();for(let j=a.length-1;j>0;j--){let p=rnd(j+1);[a[j],a[p]]=[a[p],a[j]]}F=Array.from({length:8},(_,i)=>a.slice(3*i,3*i+3));if(F.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join())).size===8)break}}
let A=F.map(c=>c.reduce((x,l)=>x|bit(Math.abs(l)-1),0n)),m=A.length,a=1+rnd(3),B=Array.from({length:n},()=>{let s=0n;for(let i=0;i<a;i++)s|=bit(rnd(m));return s});
let u=0;for(let i=0;i<n;i++){let ok=false;for(let s=1;s<1<<m;s++){let x=s,p=0;while(x){x&=x-1;p++}if(p>a)continue;let v=0n;for(let j=0;j<m;j++)if(s>>j&1)v^=A[j];if(v===bit(i)){ok=true;break}}if(!ok)u++}
let beta=0;for(let j=0;j<m;j++)beta=Math.max(beta,B.filter(x=>x&bit(j)).length);
let R=B.map((s,i)=>{let v=bit(i);for(let j=0;j<m;j++)if(s&bit(j))v^=A[j];return v}),q=rank(R);
assert(q*(1+4*beta)>=u,"rank bound");bounds++;
let observed=new Set(),pairs=new Set;
for(let x=0n;x<64n;x++){let d=A.reduce((s,v,j)=>s|(par(v&x)?bit(j):0n),0n),c=R.reduce((s,v,i)=>s|(par(v&x)?bit(i):0n),0n),y=B.reduce((s,v,i)=>s|(par(v&d)?bit(i):0n),0n)^c;
assert(x===y,"recovery");observed.add(c.toString());pairs.add(d+","+c);words++}
assert(observed.size===2**q&&pairs.size===64,"bijective correction");labels+=observed.size;trial++;
}return{fixtures,arbitraryBTrials:trial,rankInequalityChecks:bounds,originalWordChecks:words,realizedCorrectionLabels:labels}
}
console.log(JSON.stringify(audit(sha256),null,2));
