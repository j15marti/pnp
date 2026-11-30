function quotientTests(prior){
const A=(v,m)=>{if(!v)throw Error(m)},bit=i=>1n<<BigInt(i),zero=n=>Array(n).fill(0n),metrics={insert:0,xor:0,reduceXor:0,representatives:0,literalTests:0,fullWords:0,peakBasisRows:0};
function ins(B,m,b){metrics.insert++;let z=m*2n+BigInt(b);while(z>>1n){let v=(z>>1n)&-(z>>1n),i=v.toString(2).length-1;if(B[i]){z^=B[i];metrics.xor++}else{B[i]=z;return true}}return z===0n}
function reduce(B,m){let z=m*2n,f=0n;while(z>>1n){let v=(z>>1n)&-(z>>1n),i=v.toString(2).length-1;if(B[i]){z^=B[i];metrics.reduceXor++}else{f|=v;z^=v*2n}}return [f,Number(z&1n)]}
const rank=B=>B.filter(x=>x).length,lit=(l,x)=>Number(Boolean(x&bit(Math.abs(l)-1)))^+(l<0);
function info(F,x){let y=[],E=0;for(let c of F){let j=c.reduce((s,l)=>{metrics.literalTests++;return s+lit(l,x)},0);y.push(1-j%2);E+=+(j===0)}return {y,E}}
function solve(F,n,y,g=[],limit=12){let t=y.reduce((s,v)=>s+v,0),B=zero(n),even=[];for(let i=0;i<F.length;i++){let c=F[i],m=c.reduce((a,l)=>a|bit(Math.abs(l)-1),0n),b=1^y[i]^(c.filter(l=>l<0).length%2);if(!ins(B,m,b))return {status:"INFEASIBLE"};if(y[i])even.push(c)}
for(let [v,b] of g)if(!ins(B,bit(v),b))return {status:"INFEASIBLE"};let d=n-rank(B),obs=zero(n);
for(let c of even)for(let l of c){let [v]=reduce(B,bit(Math.abs(l)-1));A(ins(obs,v,0),"rank")}
let masks=obs.filter(x=>x).map(v=>v>>1n),rho=masks.length;if(rho>limit)return {status:"UNKNOWN",d,rho,t};
let ans=zero(t+1),q=1n<<BigInt(d-rho),marg=Array.from({length:t+1},()=>zero(2*n));
for(let j=0;j<2**rho;j++){metrics.representatives++;let C=B.slice();for(let i=0;i<rho;i++)A(ins(C,masks[i],j>>i&1),"surjective");metrics.peakBasisRows=Math.max(metrics.peakBasisRows,rank(B)+rank(obs)+rank(C));
let x=0n,vals=[];for(let v=0;v<n;v++){let [f,b]=reduce(C,bit(v));if(b)x|=bit(v);vals.push([f,b])}let a=info(F,x);A(a.y.every((v,i)=>v===y[i]),"lift");
ans[a.E]+=q;for(let v=0;v<n;v++){let [f,b]=vals[v];if(f){A(q%2n===0n,"free");marg[a.E][2*v]+=q/2n;marg[a.E][2*v+1]+=q/2n}else marg[a.E][2*v+b]+=q}}
A(ans.reduce((s,v)=>s+v,0n)===(1n<<BigInt(d)),"mass");
return {status:"DONE",d,rho,t,ans,marg}}
const sum=(a)=>a.reduce((s,v)=>s+v,0),same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function packet(g,offset=0){let F=[];for(let i=0;i<g;i++){let a=offset+3*i+1,b=a+1,c=a+2;F.push([a,b,c],[a,-b,-c],[-a,b,-c],[-a,-b,c])}return F}
let compare=[],pair=[],complementChecks=0;for(let [label,F] of [["UNSAT",prior.seedU],["SAT",prior.seedH]]){let map=new Map(),near=null,nearT=Infinity,examples=new Map();
for(let i=0;i<32768;i++){metrics.fullWords++;let x=BigInt(i),a=info(F,x),y=info(F,x^32767n);A(y.y.every((v,j)=>v===1-a.y[j])&&y.E===a.E+F.length/4-sum(a.y)/2,"complement");complementChecks++;let k=a.y.join("");if(!map.has(k))map.set(k,zero(sum(a.y)+1));map.get(k)[a.E]++;if(!examples.has(sum(a.y)))examples.set(sum(a.y),a.y);if(a.E===(label==="SAT"?0:1)&&sum(a.y)<nearT){near=x;nearT=sum(a.y)}}
for(let [t,y] of examples){let a=solve(F,15,y);A(a.status==="DONE"&&same(a.ans,map.get(y.join(""))),"quotient vs brute");let b=solve(F,15,y.map(v=>1-v));for(let e=0;e<=t;e++){let f=e+F.length/4-t/2;if(f>=0&&f<b.ans.length){A(a.ans[e]===b.ans[f],"complement histogram");for(let v=0;v<15;v++){A(a.marg[e][2*v]===b.marg[f][2*v+1]&&a.marg[e][2*v+1]===b.marg[f][2*v],"complement marginal")}}else A(a.ans[e]===0n,"out-of-range bin")}
compare.push({label,t,d:a.d,rho:a.rho,counts:a.ans})}
let y0=info(F,near).y,b0=solve(F,15,y0);
for(let g of [1,4,16,64]){let C=F.concat(packet(g,15)),n=15+3*g,y=y0.concat(Array(4*g).fill(0)),a=solve(C,n,y);A(a.status==="DONE"&&same(a.ans,b0.ans.map(v=>v*(1n<<BigInt(2*g)))),"growing pair");pair.push({label,n,t:a.t,d:a.d,rho:a.rho,counts:a.ans,baseNearT:nearT})}
}
let F=packet(4),a=solve(F,12,Array(16).fill(1));A(a.rho===8&&a.ans[4]===256n,"prior cap fallback");
let high=[];for(let g of [4,16,64]){let F=packet(g),n=3*g,y=Array(4*g).fill(0);for(let i=0;i<4;i++)y[i]=1;let a=solve(F,n,y);A(a.ans[1]===(1n<<BigInt(2*g)),"high complement seed");high.push({n,t:4*g-4,complementT:4,rho:a.rho,exactEnergy:g-1,exactCount:a.ans[1]})}
return {compare,pair,high,complementChecks,fallback:{t:a.t,rho:a.rho,d:a.d,exactE4:a.ans[4]},metrics}
}
if(require.main===module)console.log(JSON.stringify(quotientTests(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),(_,v)=>typeof v==='bigint'?v.toString():v,2));
module.exports=quotientTests;
