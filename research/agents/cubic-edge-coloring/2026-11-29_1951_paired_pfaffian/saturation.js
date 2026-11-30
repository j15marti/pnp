function main(){
const assert=(v,m)=>{if(!v)throw Error(m)},pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
let assignments=0,cells=0,flips=0,graphs=0,violations=0;
for(let g of [Array.from({length:9},(_,i)=>[Math.floor(i/3),3+i%3]),[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],Array.from({length:8},(_,i)=>[0,1,2].map(j=>[i,i^(1<<j)]).filter(([a,b])=>a<b)).flat()]){
let n=g.length,v=2*n/3;let inc=Array.from({length:v},()=>[]);g.forEach(([a,b],e)=>{inc[a].push(e);inc[b].push(e)});for(let sign of [0,1,2,3]){graphs++;let seed=sign*91+7,sgn=inc.map(a=>a.map(()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return sign===0?0:seed>>>31}));let E=x=>inc.reduce((s,a,u)=>{let b=a.map((e,j)=>(x>>e&1)^sgn[u][j]);return s+ +(b[0]===b[1]&&b[1]===b[2])},0);let es=Array.from({length:2**n},(_,x)=>E(x));assignments+=es.length;
let guardMasks=[0,...Array.from({length:n},(_,i)=>1<<i)];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)guardMasks.push((1<<i)|(1<<j));
for(let mask of guardMasks){let r=pop(mask),bins=new Map();for(let x=0;x<es.length;x++){let k=x&mask;if(!bins.has(k))bins.set(k,Array(v+1).fill(0));bins.get(k)[es[x]]++;}for(let z of bins.values()){let c=0;for(let e=0;e<=v;e++){c+=z[e];if(z[e]){assert(z[e]>=2**Math.max(0,Math.ceil((n/3-2*e-r)/5)),"exact");cells++;}if(c){assert(c>=2**Math.max(0,Math.ceil((n/3-r)/5)),"cum");cells++;}}}}
for(let x=0;x<Math.min(es.length,64);x++){for(let mask of [0,1,3]){let e=es[x],r=pop(mask);for(let exact of [false,true]){let ban=new Set();for(let i=0;i<n;i++)if(mask>>i&1)ban.add(i);for(let u=0;u<v;u++){let a=inc[u],b=a.map((ed,j)=>(x>>ed&1)^sgn[u][j]);let s=b.reduce((a,b)=>a+b,0);if(s===0||s===3){if(exact)a.forEach(ed=>ban.add(ed));}else ban.add(a[b.indexOf(s===1?1:0)]);}
let used=new Set(),pack=[];for(let i=0;i<n;i++)if(!ban.has(i)&&g[i].every(u=>!used.has(u))){pack.push(i);g[i].forEach(u=>used.add(u));}
let q=exact?Math.max(0,Math.ceil((n/3-2*e-r)/5)):Math.max(0,Math.ceil((n/3+e-r)/5));assert(pack.length>=q,"pack size");for(let t=0;t<2**pack.length;t++){let y=x;pack.forEach((ed,i)=>{if(t>>i&1)y^=1<<ed});assert((y&mask)===(x&mask)&&(exact?es[y]===e:es[y]<=e),"pack");flips++}}}}
}}
return {graphs,assignments,cells,flips,violations};}
console.log(JSON.stringify(main(),null,2));
