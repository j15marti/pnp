"use strict";
function check(){
let checks=0,cases=0,labels=0;const A=(x)=>{checks++;if(!x)throw Error("assert "+checks)};
let seed=49;function rnd(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k;}
for(let n=1;n<=3;n++){const B=1<<n,V=2*B-1;for(let mask=1;mask<(1<<B);mask++){if(n===3&&mask>24&&mask%19!==0)continue;
let f=Array(V+1).fill(0);for(let i=0;i<B;i++)f[B+i]=(mask>>i)&1;for(let v=B-1;v;v--)f[v]=f[v*2]|f[v*2+1];
for(let trial=0;trial<4;trial++){let p=Array.from({length:V+1},(_,i)=>i?rnd(19):0),m=Array(V+1).fill(0);for(let v=V;v>=1;v--)m[v]=!f[v]?0:v>=B?p[v]:Math.min(p[v],m[2*v]+m[2*v+1]);
let flow=Array(V+1).fill(0);flow[1]=m[1];for(let v=1;v<B;v++){flow[2*v]=Math.min(flow[v],m[2*v]);flow[2*v+1]=flow[v]-flow[2*v];A(flow[2*v+1]<=m[2*v+1]);}
for(let v=1;v<=V;v++)A(flow[v]<=p[v]&&(f[v]||flow[v]===0));A(flow.reduce((a,b)=>a+b,0)===(n+1)*m[1]);
let best=Infinity;
for(let bits=0;bits<(1<<(V-1));bits++){const c=v=>v===1?0:(bits>>(v-2))&1;let loss=0,floss=0;for(let v=1;v<=V;v++){let e=c(v)!==(v>=B?f[v]:c(v*2)|c(v*2+1));if(e){loss+=p[v];floss+=flow[v];}}A(floss>=m[1]);best=Math.min(best,loss);labels++;}
A(best===m[1]);cases++;
}
let p=Array(V+1).fill(0);for(let v=B;v<=V;v++)if(f[v])for(let u=v;u;u>>=1)p[u]++;
let total=p.reduce((a,b)=>a+b,0);for(let j=0;j<=n;j++){let loss=0;for(let v=1;v<=V;v++){let dep=Math.floor(Math.log2(v));const c=u=>Math.floor(Math.log2(u))>j?f[u]:0;let e=c(v)!==(v>=B?f[v]:c(2*v)|c(2*v+1));if(e)loss+=p[v];}A(loss*(n+1)===total);}
}}
return {checks,cases,labels};
}
console.log(JSON.stringify(check()));
