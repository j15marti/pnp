'use strict';
function checker(){
const assert=(x,m)=>{if(!x)throw Error(m)},par=x=>{let p=0;while(x){p^=1;x&=x-1}return p},pc=x=>{let c=0;while(x){c++;x&=x-1}return c};
const mul=(a,b,d,f)=>{let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&(1<<d))a^=f}return r};
let seed=881921;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
let C={characters:0,projection:0,chart:0,cardinalities:0,exactDP:0,dpStates:0,flat:0};
for(const [d,f] of [[1,3],[2,7],[3,11],[4,19],[5,37]]){
const D=1<<d;
const rows=Array.from({length:D*D},(_,x)=>x|(mul(x&(D-1),x>>d,d,f)<<(2*d)));
for(let t=1;t<=d;t++){
const M=1<<t, graph=rows.map(x=>x&((1<<(2*d+t))-1)), counts=Array(M).fill(0);
for(const x of graph)counts[x>>(2*d)]++;
for(let z=0;z<M;z++){assert(counts[z]===(D-1)*(D/M)+(z===0?D:0),"fiber cardinality");C.cardinalities++}
let chars=d<=4?Array.from({length:(1<<(2*d+t))-1},(_,i)=>i+1):Array.from({length:500},()=>1+rnd((1<<(2*d+t))-1));
for(const a of chars){let sum=0;for(const x of graph)sum+=par(a&x)?-1:1;assert((a>>(2*d))?Math.abs(sum)===D:sum===0,"small bias");C.characters++}
for(let i=0;i<150;i++){
let q=1+rnd(d),span=new Set([0]),A=[];while(A.length<q){let a=1+rnd((1<<(2*d+t))-1);if(span.has(a))continue;A.push(a);for(const b of [...span])span.add(a^b)}
let hist=Array(1<<q).fill(0);for(const x of graph){let y=0;A.forEach((a,j)=>y|=par(a&x)<<j);hist[y]++}
for(const v of hist)assert(v>0&&Math.abs(v*(1<<q)-D*D)<=((1<<q)-1)*D,"projection bound");C.projection++;
}
for(let i=0;i<20;i++){
let u0=rnd(D),a=1+rnd(D-1);let seen=new Set();
for(let e=0;e<2;e++)for(let v=0;v<D;v++){
let w=mul(u0^(e?a:0),v,d,f)&(M-1), w0=mul(u0,v,d,f)&(M-1), av=mul(a,v,d,f)&(M-1);
let y=w^w0,z=av^y;assert((e||y===0)&&(!e||z===0),"chart implication");seen.add(e+" "+y+" "+z)
}
assert(seen.size===2*M,"chart projection");C.chart++;
}
if(d<=3){
const out=graph.map(x=>x>>(2*d)), n=D*D, all=(1n<<BigInt(n))-1n, masks=Array.from({length:n-1},(_,i)=>{let m=0n;for(let x=0;x<n;x++)if(par((i+1)&x))m|=1n<<BigInt(x);return m});
const targets=Array.from({length:M},(_,z)=>{let m=0n;for(let x=0;x<n;x++)if(out[x]===z)m|=1n<<BigInt(x);return m});
const memo=new Map();function dp(S){if(memo.has(S))return memo.get(S);for(const m of targets)if((S&m)===S){memo.set(S,0);return 0}let best=2*d;for(const m of masks){let A=S&m,B=S^A;if(!A||!B)continue;best=Math.min(best,1+Math.max(dp(A),dp(B)))}memo.set(S,best);return best}
assert(dp(all)===d+t,"exact parity decision depth");C.exactDP++;C.dpStates+=memo.size
}
}
if(d<=4)for(let x=1;x<D*D;x++)for(let y=1;y<D*D;y++){let a=x&(D-1),b=x>>d,c=y&(D-1),e=y>>d;let det=mul(a,e,d,f)^mul(b,c,d,f);if(!det){let hits=0;for(let k=0;k<D;k++)if(mul(a,k,d,f)===c&&mul(b,k,d,f)===e)hits++;assert(hits===1,"K-line isotropic");C.flat++}}
}
return C
}
console.log(JSON.stringify(checker(),null,2));
