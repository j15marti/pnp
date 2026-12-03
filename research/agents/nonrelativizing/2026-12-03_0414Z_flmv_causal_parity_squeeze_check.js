// CPS-1 finite checker; Node.js. No asymptotic/runtime claim.
function run(){
let seed=0x31415926;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
const pc=x=>{let c=0;while(x){x&=x-1;c++;}return c;},par=x=>pc(x)&1;
function rank(rows){const basis=new Map();let r=0;for(let x of rows){while(x){const b=31-Math.clz32(x);if(basis.has(b))x^=basis.get(b);else{basis.set(b,x);r++;break;}}}return r;}
function span(rows){let v=[0];for(const h of rows)v=[...new Set(v.concat(v.map(x=>x^h)))];return v;}
let linearCases=0,leafCases=0,leafMatrices=0,prefixQueries=0,admissionChecks=0,rankChecks=0;
for(let n=1;n<=6;n++)for(let rep=0;rep<48;rep++){
 const N=1<<n,mask=N-1, A=Array.from({length:rep%(n+1)},()=>rand()&mask),h=(rand()>>>8)&mask;
 const groups=new Map();for(let u=0;u<N;u++){const a=A.reduce((x,v,i)=>x|(par(v&u)<<i),0);if(!groups.has(a))groups.set(a,[]);groups.get(a).push(u);}
 const distance=Math.min(...span(A).map(a=>pc(h^a)));
 for(const fiber of groups.values()){
  const memo=new Map();function optimal(xs){if(xs.every(x=>par(x&h)===par(xs[0]&h)))return 0;const key=xs.join(",");if(memo.has(key))return memo.get(key);let best=n+1;for(let i=0;i<n;i++){const a=xs.filter(x=>!(x&(1<<i))),b=xs.filter(x=>x&(1<<i));if(a.length&&b.length)best=Math.min(best,1+Math.max(optimal(a),optimal(b)));}memo.set(key,best);return best;}
  if(optimal(fiber)!==distance)throw Error("linear fiber mismatch");linearCases++;
 }
 const m=1+rep%Math.min(n,4),t=(rep>>>2)%3,H=Array.from({length:m},()=> (rand()>>>9)&mask),budget=Math.min(n,m*t);
 let R=n+1;for(let s=0;s<N;s++)if(pc(s)<=budget)R=Math.min(R,rank(H.map(h=>h&~s)));
 const salt=rand(), leaves=new Map();for(let u=0;u<N;u++){
  let probes=0,answers=0,out=0;for(let j=0;j<m;j++){let v=(salt^(j*2654435761))>>>0;for(let a=0;a<t;a++){const i=v%n,bit=(u>>>i)&1;probes|=1<<i;answers|=bit<<i;v=(Math.imul(v^(bit+17),2246822519)+a+1)>>>0;}out|=(v&1)<<j;}
  const key=probes+":"+answers;let z=leaves.get(key);if(!z){z={probes,answers,out,size:0,good:0};leaves.set(key,z);}if(z.out!==out)throw Error("non-cylinder");
  z.size++;const truth=H.reduce((x,h,j)=>x|(par(h&u)<<j),0);if(out===truth)z.good++;
 }
 let good=0;for(const z of leaves.values()){const rr=rank(H.map(h=>h&~z.probes));if(z.size!==2**(n-pc(z.probes))||z.good>z.size/2**rr)throw Error("leaf bound");good+=z.good;leafCases++;}
 if(good>N/2**R)throw Error("cover bound");leafMatrices++;
}
for(let n=1;n<=10;n++)for(let B=1;B<=n;B++){
 const m=Math.floor(n/B);for(let s=0;s<(1<<n);s++){if(pc(s)>Math.floor(m*B/2))continue;const H=Array.from({length:m},(_,i)=>(1<<((i+1)*B))-1);if(rank(H.map(h=>h&~s))<m-Math.floor(pc(s)/B))throw Error("block rank");rankChecks++;}
 for(let u=0;u<(1<<n);u++){
  const a=Array.from({length:m+1},(_,j)=>par(u&((1<<(j*B))-1)));
  for(let i=1;i<=n;i++){let j=Math.floor(i/B),rem=u&(((1<<i)-1)^((1<<(j*B))-1));if((a[j]^par(rem))!==par(u&((1<<i)-1)))throw Error("prefix");prefixQueries++;}
  const ends=Array.from({length:Math.ceil(n/B)+1},(_,j)=>Math.min(n,j*B)),exact=ends.map(i=>par(u&((1<<i)-1)));
  for(let flips=0;flips<(1<<(ends.length-1));flips++){
   const v=exact.map((z,j)=>j?z^((flips>>>(j-1))&1):z);let valid=true;for(let j=1;j<ends.length;j++){const block=((1<<ends[j])-1)^((1<<ends[j-1])-1);if((v[j]^v[j-1])!==par(u&block))valid=false;}if(valid!==(flips===0))throw Error("admission");admissionChecks++;
  }
 }
}
return {linearCases,leafCases,leafMatrices,prefixQueries,admissionChecks,rankChecks,discrepancies:0};
}
console.log(JSON.stringify(run(),null,2));
