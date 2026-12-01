// Node.js: exact small DAG checks of the laminar-selector terminal.
const assert=require('node:assert/strict');
let seed=0x9b07a1c3;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function check(n,arcs){let pairs=new Map();arcs.forEach((e,i)=>{if(e[2]){let x=Math.abs(e[2]);if(!pairs.has(x))pairs.set(x,[]);pairs.get(x).push(i)}});let ids=[...pairs.keys()],guards=new Set();
for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){let x=ids[i],y=ids[j];if(guards.has(x)||guards.has(y))continue;let[a,b]=pairs.get(x),[c,d]=pairs.get(y);if((a<c&&c<b&&b<d)||(c<a&&a<d&&d<b)){guards.add(x);guards.add(y)}}let gs=[...guards];
let I=Array.from({length:n},(_,i)=>1<<i),E=(a,b)=>Array.from({length:n},(_,i)=>i===a?1<<b:0),or=(a,b)=>a.map((x,i)=>x|b[i]),mul=(a,b)=>a.map(x=>{let r=0;for(let j=0;j<n;j++)if(x&(1<<j))r|=b[j];return r});
let result=false;
for(let mask=0;mask<1<<gs.length;mask++){let fixed=new Map(gs.map((x,i)=>[x,Boolean(mask&(1<<i))]));function seg(lo,hi){let R=I;for(let i=lo;i<hi;i++){let[a,b,l]=arcs[i],edge=E(a,b);if(!l||fixed.has(Math.abs(l))){if(!l||fixed.get(Math.abs(l))===(l>0))R=mul(R,or(I,edge));continue}let [p,q]=pairs.get(Math.abs(l));assert(p===i&&q<hi);let K=seg(i+1,q),[c,d]=arcs[q],right=E(c,d);let Z=or(K,or(mul(edge,K),mul(K,right)));R=mul(R,Z);i=q;}return R}
if(seg(0,arcs.length)[0]&(1<<(n-1)))result=true;}
let brute=false;for(let mask=0;mask<1<<ids.length;mask++){let x=new Map(ids.map((id,i)=>[id,Boolean(mask&(1<<i))])),reach=1;for(const[a,b,l]of arcs)if((reach&(1<<a))&&(!l||x.get(Math.abs(l))===(l>0)))reach|=1<<b;if(reach&(1<<(n-1)))brute=true}assert.equal(brute,result);return gs.length}
let cases=1800,gs=0,laminar=0,max=0;
for(let t=0;t<cases;t++){let n=3+rnd(6),arcs=[];for(let a=0;a<n-1;a++)for(let b=a+1;b<n;b++)if(rnd(3)===0)arcs.push([a,b,0]);let ix=arcs.map((_,i)=>i);for(let i=ix.length-1;i>0;i--){let j=rnd(i+1);[ix[i],ix[j]]=[ix[j],ix[i]]}let k=Math.min(5,Math.floor(ix.length/2),rnd(6));for(let i=0;i<k;i++){arcs[ix[2*i]][2]=i+1;arcs[ix[2*i+1]][2]=-(i+1)}let g=check(n,arcs);gs+=g;max=Math.max(max,g);if(!g)laminar++}console.log({cases,laminar,guarded:cases-laminar,totalGuards:gs,max,errors:0});