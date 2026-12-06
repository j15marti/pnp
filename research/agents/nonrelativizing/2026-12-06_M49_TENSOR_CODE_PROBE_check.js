// M49-TCP checker. Node.js or compatible JS runtime; exact finite algebraic controls.
"use strict";
const assert=(x,m)=>{if(!x)throw Error(m)};
const wt=x=>{let k=0;while(x){x&=x-1n;k++}return k};
const parity=x=>wt(BigInt(x))&1;
const nextpow=x=>2**Math.ceil(Math.log2(x));
const floorpow=x=>2**Math.floor(Math.log2(x));
let counts={inner:0,outer:0,tensor:0,packing:0,subset:0,parameters:0,bank:0};
function potential(rows,m,l){
  let s=0n;
  for(let x=1;x<(1<<m);x++){
    let z=1n;
    for(let j=0;j<l;j++){
      let p=0,u=false;
      for(let i=0;i<m;i++)if((x>>i)&1){
        if(rows[i][j]<0)u=true;else p^=rows[i][j];
      }
      z*=BigInt(u?3:p?2:4);
    }
    s+=z;
  }
  return s;
}
function inner(m){
  let l=nextpow(8*m),rows=Array.from({length:m},()=>Array(l).fill(-1));
  const initial=potential(rows,m,l);
  assert((initial<<BigInt(l/4))<4n**BigInt(l),"initial estimator");
  for(let i=0;i<m;i++)for(let j=0;j<l;j++){
    rows[i][j]=0;let a=potential(rows,m,l);
    rows[i][j]=1;let b=potential(rows,m,l);
    rows[i][j]=a<=b?0:1;
  }
  assert((potential(rows,m,l)<<BigInt(l/4))<4n**BigInt(l),"final estimator");
  const enc=x=>rows.reduce((a,row,i)=>((x>>i)&1)?a^row.reduce((v,b,j)=>v|(BigInt(b)<<BigInt(j)),0n):a,0n);
  for(let x=1;x<(1<<m);x++){assert(wt(enc(x))>l/4,"inner distance");counts.inner++}
  return {l,enc};
}
function pm(a,b){while(a&&31-Math.clz32(a)>=31-Math.clz32(b))a^=b<<(Math.clz32(b)-Math.clz32(a));return a}
function irred(m){for(let p=(1<<m)|1;p<(1<<(m+1));p+=2){
  let ok=true;for(let d=1;d<=m/2;d++)for(let b=1<<d;b<(1<<(d+1));b++)if(pm(p,b)===0)ok=false;
  if(ok)return p;
}throw Error("irreducible")}
function mul(a,b,p,m){let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&(1<<m))a^=p}return z}
function pow(a,e,p,m){let z=1;while(e){if(e&1)z=mul(z,a,p,m);a=mul(a,a,p,m);e>>=1}return z}
function basis(m){let {l,enc}=inner(m),q=1<<m,p=irred(m),mp=floorpow(m),d=q/2*mp,n=q*l,G=[];
 for(let i=0;i<d;i++){let e=Math.floor(i/mp),b=i%mp,v=0n;for(let a=0;a<q;a++)v|=enc(mul(1<<b,pow(a,e,p,m),p,m))<<BigInt(a*l);G.push(v)}
 assert(d>=n/64&&d<=n/16,"rate");
 let lim=d<=12?2**d:1024,seed=17n,mask=(1n<<BigInt(d))-1n;
 for(let i=1;i<lim;i++){seed=(seed*6364136223846793005n+1n)&mask;let x=d<=12?BigInt(i):seed;if(!x)continue;
 let z=0n;for(let j=0;j<d;j++)if((x>>BigInt(j))&1n)z^=G[j];
 assert(wt(z)>=n/8,"outer distance");counts.outer++}
 return G;
}
for(let m=1;m<=5;m++)basis(m);
function tensor(a,b,n){let z=0n;for(let i=0;i<n;i++)if((a>>BigInt(i))&1n)z|=b<<BigInt(n*i);return z}
let G=[3n,5n],Q=G.flatMap(a=>G.map(b=>tensor(a,b,3)));
let words=Array.from({length:16},(_,s)=>Q.reduce((v,q,i)=>((s>>i)&1)?v^q:v,0n));
assert(new Set(words).size===16,"tensor independence");
for(let i=0;i<16;i++)for(let j=i+1;j<16;j++){assert(wt(words[i]^words[j])>=4,"tensor distance");counts.tensor++}
for(let a=0;a<512;a++)for(let l=1;l<=4;l++){let count=words.filter((z,s)=>wt(BigInt(s))===l&&wt(z^BigInt(a))<=1).length;assert(count<=1,"packing");counts.packing++}
let image=new Set();for(let m=0;m<512;m++){let y=Q.reduce((z,q,i)=>z|(parity(q&BigInt(m))<<i),0);image.add(y);counts.bank++}
assert(image.size===16,"bank surjective");
function choose(n,k){let x=1n;for(let i=1;i<=k;i++)x=x*BigInt(n-i+1)/BigInt(i);return x}
for(let K=2;K<=10;K++)for(let k=1;k<=K;k++)for(let l=1;l<=k;l++){
 let seen=new Map();for(let x=0;x<(1<<K);x++)if(wt(BigInt(x))===k){
 for(let y=x;y;y=(y-1)&x)if(wt(BigInt(y))===l)seen.set(y,(seen.get(y)||0)+1)}
 assert(BigInt(seen.size)===choose(K,l),"uniform subset support");
 for(let c of seen.values())assert(BigInt(c)===choose(K-l,k-l),"uniform subset multiplicity");
 counts.subset++}
const H=x=>-x*Math.log2(x)-(1-x)*Math.log2(1-x);
for(let k=64;k<=4096;k+=3)for(let j=1;j<=5;j++){
 let K=k*2**j,h=k*Math.log2(K/k);
 assert(2**(-(1-H(.25)-H(1/64))*k)+2**(H(1/64)*k-3*h/32-k/4)<.125,"tail bound");
 assert(h>=k,"entropy");counts.parameters++;
}
console.log(JSON.stringify(counts));
