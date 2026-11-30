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

let s2=Date.now(), extra={pair:[],ringDP:[],cubeTests:0,cubeWords:0,guardChecks:0};
// BKS enforcer, independent from old project code.
let F=[],fresh=2;
function S(l0,l1,l2){let a=fresh++,b=fresh++,c=fresh++;F.push([l0,-a,b],[l1,-b,c],[l2,a,-c],[a,b,c],[-a,-b,-c]);}
function enforcer(x){let y=fresh++;S(x,y,y);S(x,-y,-y);}
enforcer(1);enforcer(-1);validate(15,F);
let G=F.map(c=>c.slice());let pos=G.findIndex(c=>c.includes(1)),neg=G.findIndex(c=>c.includes(-1));G[pos][G[pos].indexOf(1)]=-1;G[neg][G[neg].indexOf(-1)]=1;validate(15,G);
for(let C of [F,G]){let bins=[[],[]];for(let i=0;i<32768;i++){let e=energy(BigInt(i),C);if(e<=1)bins[e].push(BigInt(i));}let a={n:15,sat:bins[0].length,e1:bins[1].length};for(let A of bins)for(let K of [1,3])compare(A,compress(A,15,1,K),15,1,K);extra.pair.push(a);}
if(extra.pair[0].sat!==0||extra.pair[1].sat===0)throw Error('paired label');
function stateOK(a,b){for(let i=0;i<3;i++){let word=a|(b<<3),v=(word>>i)&1,u=(word>>(i+1))&1,w=(word>>(i+2))&1;if(!v&&u&&w)return false;}return true;}
function ringRep(g,r,K){let out=[];for(let first=1;first<8;first++){let dp=Array.from({length:8},()=>[]);dp[first]=[BigInt(first)];for(let j=1;j<g;j++){let next=Array.from({length:8},()=>[]);for(let b=1;b<8;b++){let raw=[];for(let a=1;a<8;a++)if(stateOK(a,b))for(let x of dp[a])raw.push(x|(BigInt(b)<<BigInt(3*j)));next[b]=compress(raw,3*(j+1),r,K);}dp=next;}for(let a=1;a<8;a++)if(stateOK(a,first))out.push(...dp[a]);}return compress(out,3*g,r,K);}
for(let g of [2,3,4,5,8,16]){let C=ring(g),K=3,r=1,n=3*g,A=ringRep(g,r,K);if(A.some(x=>energy(x,C)))throw Error('ring word');let full=3n**BigInt(g)+1n;if(g<=5){let all=[];for(let x=0;x<2**n;x++)if(!energy(BigInt(x),C))all.push(BigInt(x));if(BigInt(all.length)!==full)throw Error('ring count');compare(all,A,n,r,K,true && g===2);}extra.ringDP.push({g,n,retained:A.length,full:full.toString()});}
for(let g of [3,4,5]){let C=ring(g),ms=masks(g,2),A=[];for(let i=0;i<2**g;i++){let w=0n;for(let j=0;j<g;j++)w|=1n<<BigInt(3*j+((i>>j)&1));if(energy(w,C))throw Error('cube');A.push(BigInt(i));extra.cubeWords++;}for(let j=1;j<2**ms.length;j++){let v=count(A,ms,BigInt(j),2**g);if(v<2**(g-2))throw Error('Reed-Muller distance');extra.cubeTests++;}}
console.log(JSON.stringify({extra,stats,extraMs:Date.now()-s2}));
