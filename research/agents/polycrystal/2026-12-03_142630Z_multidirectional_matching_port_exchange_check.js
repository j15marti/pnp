// Standalone Node.js checker: node 2026-12-03_142630Z_multidirectional_matching_port_exchange_check.js
function check(){
 let seed=281; function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function pc(x){let k=0;for(;x;x&=x-1)k++;return k}
 function assert(v){if(!v)throw Error("mismatch")}
 function solver(n,W){let cache=new Map([[0,0]]); function f(s){if(cache.has(s))return cache.get(s);let i=31-Math.clz32(s&-s),best=Infinity;for(let j=i+1;j<n;j++)if((s>>j&1)&&W[i][j]!==null)best=Math.min(best,W[i][j]+f(s^(1<<i)^(1<<j)));cache.set(s,best);return best}return f}
 let local=0, source=0, graphs=0,pairs=0, maxdiff=0, gapChecks=0;
 for(let w=0;w<=4;w++){
 let W=Array.from({length:6},()=>Array(6).fill(null));for(let i=0;i<4;i++){W[i][4]=W[i][5]=0;for(let j=i+1;j<4;j++)W[i][j]=w}W[4][5]=w;
 let f=solver(6,W);for(let s=0;s<16;s++){let a=s&1,b=s>>1&1,c=s>>2&1;assert(f(63^s)===(pc(s)%2?Infinity:w*Number(a===b&&b===c)));local++}
 }
 function nae(a,b,c){return +(a===b&&b===c)}
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)for(let g=0;g<2;g++){assert(Math.min(...[0,1].map(u=>nae(a,b,u)+nae(u^1,c,g)))===+(a===b&&b===c&&c===g));source++}
 for(let p of [4,6,8])for(let t=0;t<80;t++){
 let n=p+2,W=Array.from({length:n},()=>Array(n).fill(null));for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rand(100)<65)W[i][j]=rand(4);
 let f=solver(n,W),vals=Array.from({length:1<<p},(_,s)=>f(((1<<n)-1)^s)),m=Math.min(...vals);if(!Number.isFinite(m))continue;graphs++;
 let opt=vals.map((v,i)=>v===m?i:-1).filter(x=>x>=0);
 for(let i=0;i<opt.length;i++)for(let j=i+1;j<opt.length;j++){let A=opt[i],B=opt[j],d=A^B,k=pc(d),num=0;for(let u=d;;u=(u-1)&d){if(vals[A^u]===m)num++;if(!u)break}assert(num>=2**(k/2));pairs++;maxdiff=Math.max(maxdiff,k)}
 for(let t2=0;t2<20;t2++){let a=rand(1<<p),b=rand(1<<p);if(!Number.isFinite(vals[a]+vals[b]))continue;let d=a^b,k=pc(d);if(!k)continue;let count=0;for(let u=d;;u=(u-1)&d){if(vals[a^u]*2<=vals[a]+vals[b])count++;if(!u)break}assert(count>=2**(k/2-1));gapChecks++}
 }
 return {local,source,graphs,pairs,maxdiff,gapChecks}
}
console.log(JSON.stringify(check()));
