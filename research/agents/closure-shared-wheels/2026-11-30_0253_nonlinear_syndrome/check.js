function run(){
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 function sha256(s){const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}let b=Array.from(s,c=>c.charCodeAt(0));assert(b.every(x=>x<128),"ASCII");let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(len/256**j)&255);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++){let k=i+4*j;w.push((b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3])}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(x+H[j])|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
 assert(sha256("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha");
 let checks={literalVisits:0,sourceWords:0,parityWords:0,rankRows:0,rankXors:0,affineSubsets:0,wideWords:0,localCertificateChecks:0};
 function lift(q,T,pad=0){
  const deg=Array(q).fill(0);for(const c of T)for(const i of c)deg[i]++;
  assert(deg.every(d=>d>0),"occurring source variables only");
  let n=0,F=[],sigma=[],ring=[],ports=[],zeros=[];
  function add(c,s){F.push(c);sigma.push(s)}
  for(let i=0;i<q;i++){
   const g=3*deg[i]+pad,L=3*g,A=Array.from({length:L},()=>++n);
   ring.push(A);ports.push(A.filter((_,j)=>j%3!==2));zeros.push(A.filter((_,j)=>j%3===2));
   for(let j=0;j<L;j++)add([-A[j],A[(j+1)%L],A[(j+2)%L]],1);
  }
  const head=Array(q).fill(0);
  for(const c of T)for(let z=0;z<6;z++)add(c.map(i=>-ports[i][head[i]++]),0);
  for(let i=0;i<q;i++){
   let a=head[i],b=0;while(a<ports[i].length){add([-ports[i][a++],-ports[i][a++],-zeros[i][b++]],1)}
   while(b<zeros[i].length)add([-zeros[i][b++],-zeros[i][b++],-zeros[i][b++]],1);
  }
  assert(n===27*T.length+3*pad*q && 3*F.length===4*n,"sizes");
  let P=new Int32Array(n+1),M=new Int32Array(n+1),par=Int32Array.from({length:n+1},(_,i)=>i),keys=new Set();
  function root(i){while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i}
  for(let c of F){assert(c.every(Number.isInteger)&&new Set(c.map(Math.abs)).size===3,"proper");const key=c.slice().sort((a,b)=>a-b).join();assert(!keys.has(key),"unique");keys.add(key);for(let l of c){(l>0?P:M)[Math.abs(l)]++;par[root(Math.abs(l))]=root(Math.abs(c[0]));checks.literalVisits++}}
  for(let i=1;i<=n;i++)assert(P[i]===2&&M[i]===2,"balance");
  const connected=Array.from({length:n},(_,i)=>root(i+1)).every(x=>x===root(1));
  const txt=`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
  return {n,F,sigma,ring,N:txt.length*8,sha256:sha256(txt),sigmaSha256:sha256(sigma.join("")),connected};
 }
 function word(x,A){let w=new Uint8Array(A.n+1);for(let i=0;i<x.length;i++)for(let j=0;j<A.ring[i].length;j++)w[A.ring[i][j]]=j%3===2?0:x[i];return w}
 function measure(w,A){let E=0,bad=0,t=0;for(let j=0;j<A.F.length;j++){let a=0;for(let l of A.F[j]){a+=l>0?w[l]:1-w[-l];checks.literalVisits++}E+=+(a===0);t+=+!(a&1);bad+=+( (a&1)!==A.sigma[j]);}return {E,bad,t}}
 function add(h,e){h[e]=(h[e]||0)+1}
 function eq(a,b){return JSON.stringify(a)===JSON.stringify(b)}
 function parity(x){let p=0;while(x){x&=x-1n;p^=1}return p}
 function affine(A){
  const rows=new Map();
  for(let j=0;j<A.F.length;j++){let x=0n,b=A.sigma[j];for(let l of A.F[j]){x^=1n<<BigInt(Math.abs(l)-1);b^=+(l<0)}checks.rankRows++;
   while(x){let bit=x&(-x),old=rows.get(bit);if(!old){rows.set(bit,[x,b]);break}x^=old[0];b^=old[1];checks.rankXors++}
   if(x===0n&&b)return null;
  }
  const piv=[...rows.keys()].sort((a,b)=>a>b?-1:a<b?1:0),free=[];for(let i=0;i<A.n;i++){let b=1n<<BigInt(i);if(!rows.has(b))free.push(b)}
  assert(free.length<=12,"finite enumeration cap");
  const h={},sol=new Set();for(let j=0;j<2**free.length;j++){let w=0n;for(let i=0;i<free.length;i++)if((j>>i)&1)w|=free[i];for(let bit of piv){let [row,rhs]=rows.get(bit);if(parity(row&w)!==rhs)w|=bit}
   let z=new Uint8Array(A.n+1),s=w.toString(2).split("").reverse();for(let i=0;i<s.length;i++)z[i+1]=+s[i];
   let m=measure(z,A);assert(!m.bad,"GE syndrome");add(h,m.E);checks.parityWords++;
   const selector=A.ring.map(a=>z[a[0]]);assert(eq(Array.from(z),Array.from(word(selector,A))),"unique lift inverse");
   assert(!sol.has(selector.join("")),"distinct");sol.add(selector.join(""));
   // Each good even clause can be certified by one true pin, each zero by two false pins.
   let pins=new Map();for(let j=0;j<A.F.length;j++)if(!A.sigma[j]){const C=A.F[j],good=C.find(l=>l>0?z[l]:!z[-l]);for(const l of good?[good]:C.slice(0,2))pins.set(Math.abs(l),z[Math.abs(l)])}
   assert(pins.size<=m.t+m.E,"certificate bound");checks.localCertificateChecks++;
  }
  return {rank:rows.size,nullity:free.length,h,sol}
 }
 function small(q,T,pad=0){let A=lift(q,T,pad),h={},sol=new Set();
  for(let j=0;j<2**q;j++){let x=Array.from({length:q},(_,i)=>(j>>i)&1),sums=T.map(c=>c.reduce((s,i)=>s+x[i],0));checks.sourceWords++;if(sums.some(a=>!(a&1)))continue;let E=6*sums.filter(a=>a===3).length,z=measure(word(x,A),A);assert(z.bad===0&&z.E===E,"energy identity");add(h,E);sol.add(x.join(""))}
  const a=affine(A);assert((a===null&&sol.size===0)||(a&&eq(a.h,h)&&a.sol.size===sol.size&&[...sol].every(x=>a.sol.has(x))),"independent affine count");
  return {n:A.n,m:A.F.length,N:A.N,sha256:A.sha256,sigmaSha256:A.sigmaSha256,t:6*T.length,connected:A.connected,rank:a?.rank??null,nullity:a?.nullity??null,h};
 }
 function bouquet(d){let v=3*d+1,E=[];for(let j=0;j<d;j++){let [a,b,c]=[3*j+1,3*j+2,3*j+3];E.push([a,b],[b,c],[a,c],[0,a],[0,b],[0,c])}return {v,E}}
 function graph(g){return {q:g.v+g.E.length,T:g.E.map(([a,b],i)=>[a,b,g.v+i])}}
 function extend(x,g){return x.concat(g.E.map(([a,b])=>1^x[a]^x[b]))}
 function graphSmall(g){let {q,T}=graph(g),A=lift(q,T),h={},S=[],no={},yes={};
  for(let j=0;j<2**g.v;j++){let x=Array.from({length:g.v},(_,i)=>(j>>i)&1),y=extend(x,g),v=measure(word(y,A),A),E=6*g.E.filter(([a,b])=>x[a]&&x[b]).length;
   assert(!v.bad&&v.E===E,"edge energy");add(h,E);if(!E)S.push(j);if(x[0]&&x[1])add(no,E);if(x[0]&&!x[1])add(yes,E);checks.sourceWords++}
  const a=affine(A);assert(a.nullity===g.v&&eq(a.h,h),"graph affine quotient");assert(yes[0]===1&&no[0]===undefined&&no[6]===1,"pair");
  let maxFlat=null;if(S.length<=17){maxFlat=0;for(let j=1;j<2**S.length;j++){const W=S.filter((_,i)=>(j>>i)&1);checks.affineSubsets++;if((W.length&(W.length-1))!==0||W.length<=maxFlat)continue;const Z=new Set(W);let ok=true;for(let x of W)for(let y of W)if(!Z.has(W[0]^x^y)){ok=false;break}if(ok)maxFlat=W.length}}
  return {n:A.n,m:A.F.length,N:A.N,sha256:A.sha256,sigmaSha256:A.sigmaSha256,connected:A.connected,t:6*g.E.length,nullity:a.nullity,h,guardYes:yes,guardNo:no,maxFlat};
 }
 let tests=[];
 for(let T of [[[0,0,1]],[[0,0,1],[1,1,0]],[[0,1,2],[1,2,3]],[[0,1,2],[0,2,3],[1,3,4]],[[0,1,2],[0,1,3],[2,3,4],[0,4,5]]])tests.push(small(1+Math.max(...T.flat()),T,1));
 let graphTests=[];for(let d=1;d<=3;d++){let a=graphSmall(bouquet(d));assert(a.h[0]===4**d+1,"bouquet count");if(d<=2)assert(a.maxFlat===2**d,"max flat");graphTests.push({d,...a})}
 let growth=[];for(let [d,k] of [[4,0],[8,0],[16,0],[32,0],[64,0],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[8,2],[12,2]]){
  let g=bouquet(d),{q,T}=graph(g),C=4n**BigInt(d)+1n,pad=k?Math.ceil(Number(C)**(1/k)/(3*q)):0,A=lift(q,T,pad);
  assert(A.connected,"connected");
  if(k)assert(C<BigInt(A.n)**BigInt(k),"unsaturated");
  for(let j=0;j<12;j++){let x=Array(g.v).fill(0);if(j===0)x[0]=1;else if(j===1)x[0]=x[1]=1;else for(let i=0;i<d;i++){let t=(i+j)%4;if(t)x[3*i+t]=1}let z=measure(word(extend(x,g),A),A);assert(!z.bad&&z.E===(j===1?6:0),"wide sample");checks.wideWords++}
  growth.push({d,k,pad,n:A.n,m:A.F.length,N:A.N,sha256:A.sha256,sigmaSha256:A.sigmaSha256,t:6*g.E.length,count:C.toString(),affineCover:(2n**BigInt(d)+1n).toString(),yesCount:1,noE0:0,noMinE:6,noMinCount:1})
 }
 return {tests,graphTests,growth,checks,scope:"Finite checks: raw strict CNF and fixed truth-parity syndrome; independent GF2 full fiber enumeration for small tests, wide counts analytic; ordinary formula SAT (zero word), NO refers to guarded syndrome cell only. Not physical bit-time/CM measurements."}
}
console.log(JSON.stringify(run(),null,2));
