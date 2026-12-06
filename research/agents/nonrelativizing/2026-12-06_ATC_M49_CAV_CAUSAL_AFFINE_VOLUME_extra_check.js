// Affine completion inverse and symmetric fractional-cover leakage controls.
function check2(){
const par=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const mul=(a,x)=>a.reduce((v,r,i)=>v|(par(r&x)<<i),0);
function rk(a,m){a=a.slice();let n=0;for(let b=0;b<m;b++){let j=a.findIndex((x,i)=>i>=n&&(x&(1<<b)));if(j<0)continue;[a[j],a[n]]=[a[n],a[j]];for(let i=0;i<a.length;i++)if(i!==n&&(a[i]&(1<<b)))a[i]^=a[n];n++}return n}
function complete(a,m){let c=a.slice();for(let b=0;b<m;b++)if(rk([...c,1<<b],m)>c.length)c.push(1<<b);if(c.length!==m)throw Error("completion");return c}
function inverse(c,y,m){let a=c.map((r,i)=>r|(((y>>i)&1)<<m));for(let b=0;b<m;b++){let j=a.findIndex((x,i)=>i>=b&&(x&(1<<b)));if(j<0)throw Error("singular");[a[j],a[b]]=[a[b],a[j]];for(let i=0;i<m;i++)if(i!==b&&(a[i]&(1<<b)))a[i]^=a[b]}return a.reduce((v,r,i)=>v|(((r>>m)&1)<<i),0)}
let seed=12345;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
let inv=0,cover=0,leak=0,checks=0;
for(let m=1;m<=7;m++)for(let k=1;k<=m;k++)for(let trial=0;trial<25;trial++){let a=[];while(a.length<k){let r=1+rnd((1<<m)-1);if(rk([...a,r],m)>a.length)a.push(r)}let c=complete(a,m);for(let x=0;x<(1<<m);x++){if(inverse(c,mul(c,x),m)!==x)throw Error("inverse");inv++}}
function bin(n,k){let r=1;for(let i=1;i<=k;i++)r=r*(n-i+1)/i;return Math.round(r)}
for(let K of [2,4])for(let J=1;J<=4;J++)for(let e=0;e<=J;e++){let N=K**J,V=0;for(let i=0;i<=e;i++)V+=bin(J,i)*(K-1)**i;let v=V/N;
let deg=Array(N).fill(0);function dist(a,b){let d=0;for(let j=0;j<J;j++){d+=+(a%K!==b%K);a=Math.floor(a/K);b=Math.floor(b/K)}return d}
for(let s=0;s<N;s++){for(let u=0;u<N;u++)deg[s]+=+(dist(s,u)<=e);if(deg[s]!==V)throw Error("volume");cover++}
for(let sig of [0,.1,.5,.9,1]){let max=Array(N).fill(0);for(let s=0;s<N;s++){let sum=0,win=0;for(let u=0;u<N;u++){let good=dist(s,u)<=e;let p=sig<=v?1/N:good?sig/V:(1-sig)/(N-V);sum+=p;if(good)win+=p;max[u]=Math.max(max[u],p)}if(Math.abs(sum-1)>1e-9||win+1e-9<sig)throw Error("channel");checks++}if(Math.abs(max.reduce((a,b)=>a+b,0)-Math.max(1,sig/v))>1e-9)throw Error("maximal leakage");leak++}}
return {affineInverseChecks:inv,symmetricCoverChecks:cover,channelRows:checks,maximalLeakageChecks:leak};
}
console.log(JSON.stringify(check2(),null,2));
