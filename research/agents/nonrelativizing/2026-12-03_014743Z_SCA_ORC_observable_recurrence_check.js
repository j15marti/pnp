// SCA-ORC-1 finite truth-table checks (not a production SAT implementation).
"use strict";
function parity(x){let p=0;while(x){p^=1;x&=x-1;}return p;}
function pull(f,F){let y=0;for(let i=0;i<F.length;i++)y|=((f>>>F[i])&1)<<i;return y;}
function learn(F,o,cap=F.length){
 let cols=[],samples=[],f=o,queries=0;
 for(;;){
  let d=cols.length,c=-1;
  for(let k=0;k<(1<<d);k++){
   if(samples.every(i=>{let s=0;for(let j=0;j<d;j++)s|=((cols[j]>>>i)&1)<<j;return parity(s&k)===((f>>>i)&1);})){c=k;break;}
  }
  if(c<0)throw Error("inconsistent sample matrix");
  let guess=0;for(let j=0;j<d;j++)if((c>>>j)&1)guess^=cols[j];
  let diff=f^guess;queries++;
  if(!diff)return {d,c,cols,queries};
  if(d===cap)return {overflow:true,queries};
  let i=0;while(!((diff>>>i)&1))i++;
  if(samples.includes(i))throw Error("nonfresh counterexample");
  samples.push(i);cols.push(f);f=pull(f,F);
 }
}
function rank(vs){let b=[];for(let v of vs){while(v){let i=31-Math.clz32(v);if(b[i]===undefined){b[i]=v;break;}v^=b[i];}}return b.filter(x=>x!==undefined).length;}
function mul(a,b,d,c){let v=0;while(b){if(b&1)v^=a;b>>>=1;a<<=1;if(a&(1<<d))a^=(1<<d)|c;}return v;}
function endpoint(rec,H,i){
 let {d,c,cols}=rec;if(!d)return 0;
 let v=1,a=d===1?c:2;
 while(H){if(H&1n)v=mul(v,a,d,c);a=mul(a,a,d,c);H>>=1n;}
 let s=0;for(let j=0;j<d;j++)s|=((cols[j]>>>i)&1)<<j;
 return parity(s&v);
}
function direct(F,o,H,i){
 let hist=[],seen=new Map();
 while(!seen.has(i)){seen.set(i,hist.length);hist.push(i);i=F[i];}
 let s=seen.get(i),t=H<BigInt(hist.length)?Number(H):s+Number((H-BigInt(s))%BigInt(hist.length-s));
 return (o>>>hist[t])&1;
}
let tests=0,ends=0,caps=0,queries=0;
function check(F,o){
 const n=F.length,rec=learn(F,o);let v=o,cols=[];
 for(let j=0;j<n;j++){cols.push(v);v=pull(v,F);}
 if(rec.d!==rank(cols)||rec.queries!==rec.d+1)throw Error("rank/query mismatch");
 tests++;queries+=rec.queries;
 for(let b=0;b<=n;b++){const r=learn(F,o,b);if(!!r.overflow!==(b<rec.d))throw Error("cap mismatch");caps++;}
 for(let i=0;i<n;i++)for(const h of [0n,1n,2n,17n,(1n<<80n)+12345n]){if(endpoint(rec,h,i)!==direct(F,o,h,i))throw Error("endpoint mismatch");ends++;}
}
for(let k=0;k<256;k++){let F=Array.from({length:4},(_,i)=>(k>>>(2*i))&3);for(let o=0;o<16;o++)check(F,o);}
let seed=20261203;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
for(let j=0;j<500;j++){let F=Array.from({length:8},()=>rand()>>>29);check(F,rand()>>>24);}
for(let n of [2,4,8,16]){let F=Array.from({length:n},(_,i)=>(i+1)%n);if(learn(F,1).d!==n)throw Error("counter rank");}
console.log(JSON.stringify({systems:tests,endpoint_checks:ends,cap_checks:caps,simulated_miters:queries,discrepancies:0}));
