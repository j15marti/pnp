// Node.js, no dependencies. Explicit finite differential tests, not universal acquisition.
let seed=65066, stats={features:0,layerAttempts:0,xors:0,candidates:0,checks:0,balancedWords:0};
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
function masks(n,r){let a=[0n];function rec(start,left,m){if(!left)return;for(let i=start;i<n;i++){let t=m|(1n<<BigInt(i));a.push(t);rec(i+1,left-1,t);}}rec(0,r,0n);return a;}
function lift(x,ms){stats.features+=ms.length;let z=0n;for(let i=0;i<ms.length;i++)if((x&ms[i])===ms[i])z|=1n<<BigInt(i);return z;}
function compress(words,n,r,K){let ms=masks(n,r),B=Array.from({length:K},()=>Array(ms.length).fill(0n)),out=[],seen=new Set();for(let x of words){stats.candidates++;if(seen.has(x))continue;seen.add(x);let v=lift(x,ms);for(let b of B){stats.layerAttempts++;let w=v;for(let i=ms.length-1;i>=0;i--)if((w>>BigInt(i))&1n){if(b[i]){w^=b[i];stats.xors++;}else{b[i]=w;out.push(x);break;}}if(w)break;}}return out;}
function parity(x){let a=0;while(x){a^=1;x&=x-1n;}return a;}
function count(words,ms,c,K){let v=0;for(let x of words){if(parity(lift(x,ms)&c)&&++v===K)break;}return v;}
function compare(A,B,n,r,K,all=false){let ms=masks(n,r);let tests=all?2**ms.length:50;for(let j=0;j<tests;j++){let c=0n;if(all)c=BigInt(j);else for(let i=0;i<ms.length;i++)if(rnd()>>>31)c|=1n<<BigInt(i);if(count(A,ms,c,K)!==count(B,ms,c,K))throw Error('mismatch');stats.checks++;}}
function product(A,B,n){return A.flatMap(a=>B.map(b=>a|(b<<BigInt(n))));}
function validate(n,C){let p=Array(n).fill(0),q=p.slice();for(let c of C){if(c.length!==3||new Set(c.map(Math.abs)).size!==3)throw Error('proper');for(let l of c)(l>0?p:q)[Math.abs(l)-1]++;}if(p.some(v=>v!==2)||q.some(v=>v!==2)||3*C.length!==4*n)throw Error('balance');}
function energy(x,C){return C.reduce((e,c)=>e+Number(c.every(l=>Boolean((x>>BigInt(Math.abs(l)-1))&1n)!==(l>0))),0);}
function ring(g){let n=3*g,C=[];for(let i=0;i<n;i++)C.push([i+1,-((i+1)%n+1),-((i+2)%n+1)]);for(let i=0;i<n;i+=3)C.push([i+1,i+2,i+3]);validate(n,C);return C;}
let start=Date.now();
for(let t=0;t<48;t++){let n=5,A=[],B=[];for(let i=0;i<32;i++){if(rnd()>>>31)A.push(BigInt(i));if(rnd()>>>31)B.push(BigInt(i));}for(let K of [1,2,4]){let a=compress(A,n,2,K),b=compress(B,n,2,K);compare([...new Set([...A,...B])],compress([...a,...b],n,2,K),n,2,K);compare(product(A,B,n),compress(product(a,b,n),2*n,2,K),2*n,2,K);}}
for(let g of [2,3,4]){let n=3*g,C=ring(g),bins=[[],[],[]];for(let i=0;i<2**n;i++){let e=energy(BigInt(i),C);stats.balancedWords++;if(e<3)bins[e].push(BigInt(i));}for(let A of bins)for(let K of [1,3])compare(A,compress(A,n,2,K),n,2,K);}
let B=[1n,2n,4n,7n],C=[[1,2,3],[1,-2,-3],[-1,2,-3],[-1,-2,3]];validate(3,C);for(let i=0;i<8;i++)if((energy(BigInt(i),C)===0)!==B.includes(BigInt(i)))throw Error('block');
let grow=[];for(let K of [1,2,4]){let A=[0n];for(let g=1;g<=24;g++){let n=3*g;A=compress(product(A,B,n-3),n,1,K);if(g<=5){let all=[0n];for(let j=0;j<g;j++)all=product(all,B,3*j);compare(all,A,n,1,K);}if([4,8,16,24].includes(g))grow.push({K,n,retained:A.length,full:(4n**BigInt(g)).toString()});}}
console.log(JSON.stringify({stats,grow,ms:Date.now()-start}));
