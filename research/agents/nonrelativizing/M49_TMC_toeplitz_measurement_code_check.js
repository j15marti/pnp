const run = function run() {
 const assert=(x)=>{if(!x)throw Error("assertion failed")};
 const parity=x=>{let a=0;while(x){a^=1;x&=x-1}return a};
 const cols=(n,m,s)=>Array.from({length:m},(_,j)=>Array.from({length:n},(_,i)=>((s>>(i-j+m-1))&1)<<i).reduce((a,b)=>a|b,0));
 const combo=(C,a)=>C.reduce((r,c,i)=>r^(((a>>i)&1)?c:0),0);
 const mul=(x,y)=>{let z=0;while(y){if(y&1)z^=x;y>>=1;x<<=1;if(x&4)x^=7}return z};
 function bank(n){let k=Math.log2(n),V=new Set([0]),pairs=[];
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)V.add((1<<i)^(1<<j)),V.add(1<<i);
 for(let a=0;a<4**k;a++){let z=Array.from({length:k},(_,i)=>(a>>(2*i))&3),u=0,v=0;
 for(let j=0;j<n;j++){let c=1;for(let i=0;i<k;i++)c=mul(c,z[i]^(((j>>i)&1)?0:1));u|=(c&1)<<j;v|=((c>>1)&1)<<j}
 V.add(u);V.add(v);V.add(u^v);pairs.push([u,v]);}
 return [V,pairs]}
 let uniform=0,seedChecks=0,posterior=0,adaptive=0, goodReports=[];
 for(const [n,m] of [[4,2],[8,3]]){let K=1<<(n+m-1);for(let a=1;a<1<<m;a++){let counts=new Array(1<<n).fill(0);for(let s=0;s<K;s++)counts[combo(cols(n,m,s),a)]++;for(let c of counts){assert(c===1<<(m-1));uniform++}}}
 for(const [n,m] of [[8,2],[16,4]]){let [V,pairs]=bank(n),good=null;let K=n===8?1<<(n+m-1):4096;
 for(let s=0;s<K;s++){let seed=n===8?s:((Math.imul(s+1,2654435761)>>>0)&((1<<(n+m-1))-1)),C=cols(n,m,seed);let ok=true;for(let a=1;a<1<<m;a++)if(V.has(combo(C,a)))ok=false;
 if(ok&&good===null)good={C,seed};seedChecks++}
 assert(good!==null);goodReports.push({n,m,bank:V.size,seed:good.seed});
 if(n===8){let C=good.C;
 for(let [u,v] of pairs){let bins=new Map();for(let x=0;x<1<<n;x++){let r=parity(u&x)+2*parity(v&x),h=C.reduce((a,c,i)=>a|(parity(c&x)<<i),0);if(!bins.has(r))bins.set(r,new Array(1<<m).fill(0));bins.get(r)[h]++}
 for(let b of bins.values()){assert(b.every(x=>x===b[0]));posterior++}}
 for(let state=0;state<4;state++)for(let i=0;i<n;i++)for(let j=0;j<n;j++){let weighted=0;for(let x=0;x<1<<n;x++){let b=parity(x&(1<<i)), c=parity(x&(1<<((j+b)%n)));let count=1+b,guess=(state^c)&((1<<count)-1);let truth=C.reduce((a,h,z)=>a|(parity(h&x)<<z),0)&((1<<count)-1);if(guess===truth)weighted+=1<<count;}assert(weighted===1<<n);adaptive++}
 }
 }
 return {uniform,seedChecks,posterior,adaptive,goodReports};
};
console.log(JSON.stringify(run(), null, 2));
