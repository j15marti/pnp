'use strict';
function run(corpus){
let tests={graphs:0,matchable:0,degreeTwo:0,majorityFailures:0,clauseDeals:0,mixedQBF:0,random40Deals:0,pcm:[]};const assert=(x,m)=>{if(!x)throw Error(m)};
let seed=19261201;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};const perms=a=>a.length?a.flatMap((x,i)=>perms(a.filter((_,j)=>j!==i)).map(p=>[x,...p])):[[]];
for(const n of [2,3,4]){const ps=perms(Array.from({length:n},(_,i)=>i)).map(p=>p.reduce((s,j,i)=>s|(1<<(i*n+j)),0));
for(let g=0;g<1<<(n*n);g++){tests.graphs++;const ms=ps.filter(p=>(g&p)===p);if(!ms.length)continue;tests.matchable++;const u=ms.reduce((s,p)=>s|p,0);let deg=0;for(let i=0;i<n;i++){let a=0,b=0;for(let j=0;j<n;j++){a+=(u>>(i*n+j))&1;b+=(u>>(j*n+i))&1}deg=Math.max(deg,a,b)}let fail=false;outer:for(let i=0;i<ms.length;i++)for(let j=i+1;j<ms.length;j++)for(let k=j+1;k<ms.length;k++){const a=ms[i],b=ms[j],c=ms[k],m=(a&b)|(b&c)|(c&a);if(!ps.some(p=>(m&p)===p)){fail=true;break outer}}assert(fail===(deg>2),"majority classification");if(fail)tests.majorityFailures++;else tests.degreeTwo++}}
const lit=(l,a)=>l===0?true:l>0?!!a[l-1]:!a[-l-1];
// theta: 5 left, 5 right, private diagonals plus three paths.
const gadget=([a,b,c])=>[[1,1,0],[2,2,0],[3,3,0],[4,4,0],[0,1,a],[1,0,a],[0,2,-a],[2,3,b],[3,0,-a],[0,4,c],[4,0,c]];
function pm(edges,assignment,n){const adj=Array.from({length:n},()=>[]),degR=Array(n).fill(0);for(const [i,j,l] of edges)if(lit(l,assignment)){adj[i].push(j);degR[j]++}const mt=Array(n).fill(-1);function dfs(i,seen){for(const j of adj[i])if(!seen[j]){seen[j]=true;if(mt[j]<0||dfs(mt[j],seen)){mt[j]=i;return true}}return false}let ok=true;for(let i=0;i<n;i++)if(!dfs(i,Array(n).fill(false))){ok=false;break}return [ok,Math.max(...adj.map(a=>a.length),...degR)]}
function matrix(F,a){return F.every(C=>C.some(l=>lit(l,a)))}
function adapter(F,a){return F.every(C=>{const c=[...C];while(c.length<3)c.push(c[c.length-1]);const [ok,deg]=pm(gadget(c),a,5);assert(deg<=2,"realized degree");return ok})}
for(let a of [1,-1])for(let b of [2,-2,1,-1])for(let c of [3,-3,2,-2,1,-1])for(let i=0;i<8;i++){const x=Array.from({length:3},(_,j)=>(i>>j)&1);assert(matrix([[a,b,c]],x)===adapter([[a,b,c]],x),"theta");tests.clauseDeals++}
function qbf(n,Q,evalf,a=[]){if(a.length===n)return evalf(a);let l=qbf(n,Q,evalf,[...a,0]),r=qbf(n,Q,evalf,[...a,1]);return Q[a.length]?l&&r:l||r}
for(let i=0;i<500;i++){const n=3+rand(4),Q=Array.from({length:n},()=>rand(7)%2),F=Array.from({length:1+rand(8)},()=>Array.from({length:3},()=>{let l=1+rand(n);return rand(11)%2?l:-l}));assert(qbf(n,Q,a=>matrix(F,a))===qbf(n,Q,a=>adapter(F,a)),"QBF");tests.mixedQBF++}
const exact=(n,a)=>Array.from({length:n},(_,i)=>a[i]+a[(i+1)%n]+a[(i+2)%n]===1).every(Boolean);
for(const n of [4,6,8,10,12,24,48,96]){let F=[];for(let i=0;i<n;i++){const a=i+1,b=(i+1)%n+1,c=(i+2)%n+1;F.push([a,b,c],[-a,-b],[-a,-c],[-b,-c])}let count=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let x=[a,b];for(let i=2;i<n;i++)x.push(1^x[i-1]^x[i-2]);assert(exact(n,x)===adapter(F,x),"PCM");count+=Number(exact(n,x))}if(n<=12){let c=0;for(let i=0;i<1<<n;i++){let x=Array.from({length:n},(_,j)=>(i>>j)&1);let t=exact(n,x);assert(t===adapter(F,x),"PCM exhaustive");c+=Number(t)}assert(c===count,"PCM count")}tests.pcm.push({n,count,components:F.length,unionDegree:3,maxRealizedDegree:2})}
const I=corpus.instances.find(i=>i.id==="RANDOM-3CNF-40");assert(!!I,"missing corpus");let hash=2166136261;for(const c of I.dimacs)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;assert(hash.toString(16).padStart(8,"0")===I.checksum_fnv1a32,"hash");assert(I.dimacs.length*8===I.encoded_bits_ascii,"length");
const F=I.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));
let nodes=0;function dpll(f){nodes++;while(true){if(f.some(c=>!c.length))return false;if(!f.length)return true;let unit=f.find(c=>c.length===1);if(!unit)break;const l=unit[0];f=f.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l))}let l=f.reduce((a,b)=>a.length<=b.length?a:b)[0];return [l,-l].some(t=>dpll(f.filter(c=>!c.includes(t)).map(c=>c.filter(x=>x!==-t))))}
assert(!dpll(F),"RANDOM-40 not UNSAT");for(let i=0;i<200;i++){let a=Array.from({length:I.nvars},()=>rand(101)%2);assert(matrix(F,a)===adapter(F,a),"random40");tests.random40Deals++}
tests.random40={bits:I.encoded_bits_ascii,checksum:I.checksum_fnv1a32,clauses:F.length,dpllNodes:nodes,vertices:10*F.length,edges:11*F.length};return tests}
const fs=require('fs'); console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
