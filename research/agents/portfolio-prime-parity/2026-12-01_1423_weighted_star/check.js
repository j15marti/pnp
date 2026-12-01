'use strict';
// node check.js [benchmarks.json]; no dependencies.
const assert=require('node:assert/strict'),fs=require('node:fs');
let seed=123456789;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
const choose=(n,k)=>{if(k<0||k>n)return 0;let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return Math.round(a)};
function fwht(a){for(let l=1;l<a.length;l*=2)for(let i=0;i<a.length;i+=2*l)for(let j=0;j<l;j++){let x=a[i+j],y=a[i+j+l];a[i+j]=x+y;a[i+j+l]=x-y}return a}
const spectral=[];let fourierChecks=0;
for(let g=3;g<=19;g+=2){let m=(g-1)/2,N=2**g;let f=fwht(Array.from({length:N},(_,x)=>Math.abs(g-2*pop(x))));let count=0,l1=0;for(let x=1;x<N;x++){let d=pop(x),k=d/2;let expected=d%2?0:2*choose(2*m-1,m-1)*(-1)**(k-1)*choose(m-1,k-1)/choose(2*m-1,2*k-2)*2; // numerator = 2^g*c =4*binom
assert(Math.abs(f[x]-expected)<1e-7);fourierChecks++;if(f[x]){count++;l1+=Math.abs(f[x])/N}}
assert.equal(count,2**(g-1)-1);spectral.push({g,terms:count,l1,ratio:l1/g})}
function brute(w,vis){let worst=0;for(let x=0;x<2**w.length;x++){if(x&~vis)continue;let best=Infinity;for(let z=0;z<2;z++){let v=0;for(let h=0;h<2**w.length;h++){if(h&vis)continue;let y=x|h,c=0;for(let i=0;i<w.length;i++)if(((y>>i)&1)!==z)c+=w[i];v=Math.max(v,c)}best=Math.min(best,v)}worst=Math.max(worst,best)}return worst}
function dp(w,vis){let H=0,W=0,S=new Set([0]);for(let i=0;i<w.length;i++){if((vis>>i)&1){W+=w[i];S=new Set([...S,...[...S].map(s=>s+w[i])])}else H+=w[i]}return H+Math.max(...[...S].map(s=>Math.min(s,W-s)))}
let visibilityChecks=0;for(let j=0;j<500;j++){let g=1+rand(7),w=Array.from({length:g},()=>1+rand(20));for(let vis=0;vis<2**g;vis++){assert.equal(dp(w,vis),brute(w,vis));visibilityChecks++}}
function dom(w,mask){let p=w.indexOf(Math.max(...w));if(w[p]<w.reduce((a,b)=>a+b,0)-w[p])return false;let sum=w.reduce((s,a,i)=>s+a*(((mask>>i)&1)?-1:1),0);assert.equal(Math.abs(sum),(((mask>>p)&1)?-1:1)*sum);return true}
let dominanceChecks=0;for(let j=0;j<300;j++){let g=2+rand(8),w=Array.from({length:g},()=>1+rand(10));w[0]=w.slice(1).reduce((a,b)=>a+b,0)+rand(3);for(let x=0;x<2**g;x++){assert(dom(w,x));dominanceChecks++}}
function add(E,m,c){E.set(m,(E.get(m)||0)+c);if(!E.get(m))E.delete(m)}
function stats(E,n){let deg=[],dominant=[];for(let i=0;i<n;i++){let a=[...E].filter(([m,c])=>(m>>BigInt(i))&1n).map(([m,c])=>Math.abs(c));deg.push(a.length);if(a.length&&2*Math.max(...a)>=a.reduce((x,y)=>x+y,0))dominant.push(i+1)}return {terms:E.size-(E.has(0n)?1:0),minIncident:Math.min(...deg),maxIncident:Math.max(...deg),dominant}}
function cyclic(n){let E=new Map;for(let i=0;i<n;i++){let a=[0,1,2].map(j=>1n<<BigInt((i+j)%n));add(E,0n,4);for(let b of a)add(E,b,-2);for(let j=0;j<3;j++)for(let k=j+1;k<3;k++)add(E,a[j]|a[k],2)}
let count=0;for(let x=0;x<4;x++){let a=[x&1,x>>1];while(a.length<n)a.push(1^a.at(-1)^a.at(-2));if(a.every((v,i)=>v+a[(i+1)%n]+a[(i+2)%n]===1))count++}
if(n<=12){let c=0;for(let x=0;x<2**n;x++){let ok=Array.from({length:n},(_,i)=>[0,1,2].reduce((s,j)=>s+((x>>((i+j)%n))&1),0)===1).every(Boolean);let val=[...E].reduce((s,[m,w])=>s+w*((pop(Number(m)&x)&1)?-1:1),0);assert.equal(val===0,ok);if(ok)c++}assert.equal(c,count)}
return {n,count,...stats(E,n)}}
function dpll(cs){let nodes=0;function solve(cs){nodes++;while(true){if(cs.some(c=>!c.length))return false;if(!cs.length)return true;let u=cs.find(c=>c.length===1);if(!u)break;cs=cs.filter(c=>!c.includes(u[0])).map(c=>c.filter(l=>l!==-u[0]))}let l=cs.reduce((a,b)=>a.length<=b.length?a:b)[0];return [l,-l].some(x=>solve(cs.filter(c=>!c.includes(x)).map(c=>c.filter(y=>y!==-x))))}return {sat:solve(cs),nodes}}
function random40(bank){const b=bank.instances.find(x=>x.id==='RANDOM-3CNF-40');let fnv=2166136261;for(let i=0;i<b.dimacs.length;i++)fnv=Math.imul(fnv^b.dimacs.charCodeAt(i),16777619)>>>0;assert.equal(fnv.toString(16).padStart(8,'0'),b.checksum_fnv1a32);assert.equal(b.dimacs.length*8,b.encoded_bits_ascii);let cs=b.dimacs.trim().split('\n').slice(1).map(l=>l.trim().split(/\s+/).map(Number).filter(Boolean)),E=new Map;for(let c of cs)for(let x=0;x<2**c.length;x++){let m=0n,w=1;for(let i=0;i<c.length;i++)if(x>>i&1){m^=1n<<BigInt(Math.abs(c[i])-1);w*=Math.sign(c[i])}add(E,m,w)}return {N:b.encoded_bits_ascii,checksum:b.checksum_fnv1a32,...dpll(cs),...stats(E,b.nvars)}}
function main(bank){return {spectral,fourierChecks,visibilityChecks,dominanceChecks,cyclic:[4,6,8,10,12,24,48,96].map(cyclic),random40:bank?random40(bank):null}}
if(typeof module!=='undefined'&&require.main===module)console.log(JSON.stringify(main(process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2])):null),null,2));
