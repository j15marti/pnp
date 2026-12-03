// SCA-ORC-1 decision-only rank threshold and maximal-bank verification.
// Finite enumeration is used only as an independent test oracle.
"use strict";
function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
function rank(vs){let b=[];for(let v of vs){while(v){let i=31-Math.clz32(v);if(b[i]===undefined){b[i]=v;break;}v^=b[i];}}return b.filter(x=>x!==undefined).length;}
function pull(f,F){let y=0;for(let i=0;i<F.length;i++)y|=((f>>>F[i])&1)<<i;return y;}
function row(cols,i){let r=0;for(let j=0;j<cols.length;j++)r|=((cols[j]>>>i)&1)<<j;return r;}
function mul(a,b,d,c){let v=0;while(b){if(b&1)v^=a;b>>>=1;a<<=1;if(a&(1<<d))a^=(1<<d)|c;}return v;}
function power(d,c,H){let v=1,a=d===1?c:2;while(H){if(H&1n)v=mul(v,a,d,c);a=mul(a,a,d,c);H>>=1n;}return v;}
function direct(F,o,H,i){let hist=[],seen=new Map();while(!seen.has(i)){seen.set(i,hist.length);hist.push(i);i=F[i];}let s=seen.get(i),t=H<BigInt(hist.length)?Number(H):s+Number((H-BigInt(s))%BigInt(hist.length-s));return (o>>>hist[t])&1;}
let cases=0,caps=0,banks=0,ends=0,thresholds=0;
function check(F,o){
 let n=F.length,cols=[],f=o;
 for(let j=0;j<=n;j++){cols.push(f);f=pull(f,F);}
 let D=rank(cols.slice(0,n));cases++;
 for(let R=0;R<=n;R++){let lo=0,hi=R+1,calls=0;while(lo<hi){let m=Math.ceil((lo+hi)/2);if(rank(cols.slice(0,m))===m)lo=m;else hi=m-1;calls++;}
 if(lo!==Math.min(D,R+1)||calls>Math.ceil(Math.log2(R+2)))throw Error("threshold");
 caps++;thresholds+=calls;}
 if(!D){if(o!==0)throw Error("zero");return;}
 let base=cols.slice(0,D);
 for(let mask=0;mask<(1<<n);mask++){if(mask.toString(2).replace(/0/g,"").length!==D)continue;
 let ids=Array.from({length:n},(_,i)=>i).filter(i=>(mask>>>i)&1),rows=ids.map(i=>row(base,i));if(rank(rows)!==D)continue;
 let candidates=[];for(let c=0;c<(1<<D);c++)if(ids.every((i,j)=>parity(rows[j]&c)===((cols[D]>>>i)&1)))candidates.push(c);
 if(candidates.length!==1)throw Error("nonunique");
 let c=candidates[0];banks++;
 for(let i=0;i<n;i++)for(let H of [0n,17n,(1n<<80n)+12345n]){if(parity(row(base,i)&power(D,c,H))!==direct(F,o,H,i))throw Error("wrong bank endpoint");ends++;}
 }
}
for(let k=0;k<256;k++){let F=Array.from({length:4},(_,i)=>(k>>>(2*i))&3);for(let o=0;o<16;o++)check(F,o);}
let seed=20261203;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
for(let j=0;j<500;j++)check(Array.from({length:8},()=>rand()>>>29),rand()>>>24);
for(let n of [2,4,8,16]){let F=Array.from({length:n},(_,i)=>Math.max(0,i-1)),f=1,cols=[];for(let j=0;j<n;j++){cols.push(f);f=pull(f,F);}if(rank(cols)!==n)throw Error("countdown");}
console.log(JSON.stringify({systems:cases,cap_checks:caps,rank_threshold_checks:thresholds,full_rank_banks:banks,endpoint_checks:ends,discrepancies:0}));
