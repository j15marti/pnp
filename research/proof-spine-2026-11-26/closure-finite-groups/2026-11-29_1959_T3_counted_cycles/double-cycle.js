#!/usr/bin/env node
function check(){
const A=(x,m)=>{if(!x)throw Error(m)};
function choose(n,k){if(k<0||k>n)return 0n;let a=1n;for(let i=1;i<=k;i++)a=a*BigInt(n-i+1)/BigInt(i);return a}
function formula(k,s,t){let F=[];for(let j=0;j<2;j++)for(let i=0;i<k;i++){let a=1+j*k+i,b=1+j*k+(i+1)%k,g=(j?-1:1)*(2*k+i+1);if(i===0&&((k&1)^(j?t:s)))a=-a;F.push([a,b,g],[-a,-b,g])}let d=Array.from({length:3*k+1},()=>[0,0]),keys=new Set;for(const c of F){A(new Set(c.map(Math.abs)).size===3,"proper");let key=c.slice().sort((x,y)=>x-y).join(",");A(!keys.has(key),"dup");keys.add(key);for(let l of c)d[Math.abs(l)][+(l<0)]++}A(d.slice(1).every(x=>x[0]===2&&x[1]===2),"balance");return F}
function analytic(k,s,t,g){let f=g.filter(x=>x===null).length,low=g.every(x=>x!==1),high=g.every(x=>x!==0);return Array.from({length:2*k+1},(_,e)=>(1n<<BigInt(k))*choose(k,e)*((1n<<BigInt(f))+BigInt((e&1)?-1:1)*BigInt((low?(s?-1:1):0)+(high?(t?-1:1):0))))}
let comparisons=0,assignments=0,checks=0,wide=0;for(let k=3;k<=5;k++)for(let s=0;s<2;s++)for(let t=0;t<2;t++){let F=formula(k,s,t);for(let g of [Array(k).fill(null),Array(k).fill(0),Array(k).fill(1),[0,1,...Array(k-2).fill(null)],[0,...Array(k-1).fill(null)]]){let a=analytic(k,s,t,g),b=Array(2*k+1).fill(0n);for(let x=0;x<1<<(3*k);x++){if(g.some((v,i)=>v!==null&&v!==((x>>(2*k+i))&1)))continue;let e=F.filter(c=>c.every(l=>(((x>>(Math.abs(l)-1))&1)^+(l<0))===0)).length;b[e]++;assignments++}A(a.every((x,i)=>x===b[i]),"double cycle");checks++;comparisons+=a.length}}
for(let k of [8,16,32,64,128,256,512])for(let s=0;s<2;s++)for(let t=0;t<2;t++){formula(k,s,t);let a=analytic(k,s,t,Array(k).fill(null));A(a.reduce((x,y)=>x+y,0n)===(1n<<BigInt(3*k)),"wide");wide++}
return {controls:checks,assignments,coefficientComparisons:comparisons,wide,scope:"exact strict balanced double-cycle controls, both conditional SAT/UNSAT when gates pinned; all root formulas SAT"}
}
console.log(JSON.stringify(check(),null,2));
