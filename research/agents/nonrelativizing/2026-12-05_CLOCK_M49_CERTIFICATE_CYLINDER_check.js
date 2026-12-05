function checker(){
let seed=719; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const pop=x=>{let p=0;while(x){p++;x&=x-1}return p};
const choose=(n,k)=>{let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return Math.round(a)};
function mul(a,b,h,mod){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&(1<<h))a^=mod}return r}
function pow(a,k,h,mod){let r=1;while(k){if(k&1)r=mul(r,a,h,mod);a=mul(a,a,h,mod);k>>=1}return r}
function mask(x,y,n,h,mod){let u=0,v=1;for(let i=0;i<n;i++){u|=parity(y&v)<<i;v=mul(v,x,h,mod)}return u}
let checks={buckets:0,uniform:0,biased:0,bias:0,extension:0,upperEscape:0}; const assert=(b,k)=>{if(!b)throw Error(k);checks[k]++};
for(const [h,mod] of [[3,11],[4,19]]){const q=1<<h;
for(let n=1;n<=5;n++){let weights=Array(1<<n).fill(0);for(let x=0;x<q;x++)for(let y=0;y<q;y++)weights[mask(x,y,n,h,mod)]++;
for(let v=1;v<(1<<n);v++){let bias=weights.reduce((z,w,u)=>z+w*(parity(u&v)?-1:1),0);assert(Math.abs(bias)<=q*(n-1),"bias")}
for(let iter=0;iter<70;iter++){let M=1+rand(5),Q=2+rand(2),k=rand(M+1),stateN=1+rand(4),N=1<<n;let dict=Array.from({length:M},()=>Array.from({length:N},()=>rand(Q))),states=Array.from({length:N},()=>rand(stateN));let subs=Array.from({length:1<<M},(_,j)=>j).filter(j=>pop(j)===k),B0=choose(M,k),B=B0*Q**k;
let tot=0,totBias=0;
for(let s=0;s<stateN;s++){let A=Array.from({length:N},(_,j)=>j).filter(j=>states[j]===s);if(!A.length)continue;
let cyl=[];for(let sub of subs){let map=new Map();for(let x of A){let key=dict.filter((_,i)=>sub>>i&1).map(row=>row[x]).join(",");if(!map.has(key))map.set(key,[]);map.get(key).push(x)}cyl.push(...map.values())}
let count=0,bc=0;
for(let x of A)for(let u=0;u<N;u++){let t=parity(x&u);if(cyl.some(C=>C.includes(x)&&C.every(z=>parity(z&u)===t))){count++;bc+=weights[u]}}
assert(cyl.length<=B,"buckets");
assert(count<=N*cyl.length,"uniform");
assert(bc<=q*q*cyl.length+q*(n-1)*B0*A.length,"biased");
tot+=count;totBias+=bc;}
assert(tot<=N*stateN*B,"uniform");
assert(totBias<=q*q*stateN*B+q*(n-1)*B0*N,"biased");
}} 
for(let m=1;m<=4;m++){let n=1<<m;for(let x=0;x<q;x++)if(x!==1){let z=[],scale=1;for(let j=0;j<m;j++){let r=pow(x,1<<j,h,mod),den=1^r;z.push(mul(r,pow(den,q-2,h,mod),h,mod));scale=mul(scale,den,h,mod)}
for(let i=0;i<n;i++){let v=1;for(let j=0;j<m;j++)v=mul(v,(i>>j&1)?z[j]:1^z[j],h,mod);assert(mul(scale,v,h,mod)===pow(x,i,h,mod),"extension")}}
for(let trial=0;trial<50;trial++){let X=rand(1<<n),x=rand(q),y=rand(q);let evalUni=0;for(let i=0;i<n;i++)if(X>>i&1)evalUni^=pow(x,i,h,mod);assert(parity(evalUni&y)===parity(X&mask(x,y,n,h,mod)),"upperEscape")}}
}
return checks;
}
console.log(JSON.stringify(checker(),null,2));
