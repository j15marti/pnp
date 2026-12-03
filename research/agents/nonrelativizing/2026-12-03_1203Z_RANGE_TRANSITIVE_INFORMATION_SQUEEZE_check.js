console.log(JSON.stringify((function run(){
"use strict";
const assert=(v,msg)=>{if(!v)throw Error(msg)};
const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
const mul=(a,b,m,p)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&(1<<m))a^=p}return c};
const trace=(a,m,p)=>{let z=0;for(let i=0;i<m;i++){z^=a;a=mul(a,a,m,p)}assert(z<2,"trace");return z};
const pow=(x,j,m,p)=>{let y=1;for(let i=0;i<j;i++)y=mul(y,x,m,p);return y};
const span=cols=>{let s=[0],seen=new Set(s);for(const a of cols)if(!seen.has(a)){const more=s.map(b=>b^a);for(const b of more)seen.add(b);s=s.concat(more)}return s};
const H=p=>p===0||p===1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p);
let count={codes:0,translatedInformationSets:0,punctureRank:0,partialListBounds:0,normalizedRowBounds:0,averageAdviceBounds:0};
for(let m=1;m<=3;m++){let M=1<<m,p=[0,3,7,11][m];
for(let t=1;t<=M;t++){
let cols=[];for(let j=0;j<t;j++)for(let b=0;b<m;b++){let f=0;for(let x=0;x<M;x++)f|=trace(mul(1<<b,pow(x,j,m,p),m,p),m,p)<<x;cols.push(f)}
let C=span(cols),R=Math.log2(C.length),I=0;
for(let x=0;x<M;x++)if(new Set(C.map(f=>f&(I|(1<<x)))).size>new Set(C.map(f=>f&I)).size)I|=1<<x;
assert(pop(I)===R,"basis");
for(let a=0;a<M;a++){let J=0;for(let x=0;x<M;x++)if(I>>x&1)J|=1<<(x^a);assert(new Set(C.map(f=>f&J)).size===C.length,"translated basis");count.translatedInformationSets++}
count.codes++;
for(let S=0;S<(1<<M);S++){
let s=pop(S),rank=Math.log2(new Set(C.map(f=>f&S)).size);
assert(rank*M>=s*R,"rank");count.punctureRank++;
if(!s)continue;
let limits=[];for(let e=0;e<=Math.floor(s/2);e++){
let a=BigInt(e),b=BigInt(s-e),ss=BigInt(s),rr=BigInt(R);
let num=(1n<<BigInt(R*(M-s)))*(ss**(ss*rr)),den=(a**(a*rr))*(b**(b*rr));
let k=0;while(k<C.length&&BigInt(k+1)**BigInt(M)*den<=num)k++;limits.push(k);
}
for(let g=S;;g=(g-1)&S){let hist=Array(s+1).fill(0);for(let f of C)hist[pop((f^g)&S)]++;
let total=0;for(let e=0;e<limits.length;e++){total+=hist[e];assert(total<=limits[e],"list entropy");count.partialListBounds++}
if(g===0)break;
}
}
}}
let state=0x5ad73a91;const rnd=n=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n};
const parity=x=>pop(x)&1;
for(let i=0;i<1200;i++){
let n=5,m=3,M=1<<m,b=1+rnd(2),q=rnd(5),A=rnd(3),K=1<<A;let circuits=[];
for(let a=0;a<K;a++){
let ops=[];for(let j=0;j<q;j++){let max=1<<(n+m+j+1);ops.push([rnd(max),rnd(max)])}
let out=Array.from({length:b},()=>rnd(1<<(n+m+q+1)));
const evaluate=(c,x)=>{let v=c|(x<<n)|(1<<(n+m));for(let j=0;j<q;j++){let [l,r]=ops[j];v|=(parity(l&v)&parity(r&v))<<(n+m+1+j)}return out.map(z=>parity(z&v)).reduce((u,z,j)=>u|(z<<j),0)};
let rows=Array.from({length:1<<n},(_,c)=>Array.from({length:M},(_,x)=>evaluate(c,x)));
assert(new Set(rows.map(r=>r.join(""))).size<=2**(2*q+b),"row bound");count.normalizedRowBounds++;circuits.push(rows);
}
// Affine-function code on three address bits: R=4, uniform seed on arbitrary subset
let G=Array.from({length:16},(_,c)=>c).filter(()=>rnd(4)!==0);if(!G.length)G=[0];
let cover=0,errors=0;
for(let c of G){let a=rnd(K),r=circuits[a][c];for(let x=0;x<M;x++){let pred=r[x];if(b===2&&!(pred&2))continue;cover++;if((pred&1)!==((c&1)^parity((c>>1)&x)))errors++}}
let alpha=cover/(G.length*M),delta=cover?errors/cover:0,mu=G.length/16;
assert(A+2*q+b+1e-10>=alpha*4*(1-H(delta))+Math.log2(mu),"average advice");count.averageAdviceBounds++;
}
return count;
})(),null,2));
