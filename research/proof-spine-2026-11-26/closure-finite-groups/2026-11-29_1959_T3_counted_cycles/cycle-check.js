#!/usr/bin/env node
function run(){
let seed=1959,rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n},A=(x,m)=>{if(!x)throw Error(m)},pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
function conv(a,b){let c=Array(a.length+b.length-1).fill(0n);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)c[i+j]+=a[i]*b[j];return c}
function local(v,mask){let t=v.edges.map((_,j)=>((mask>>j)&1)^v.sign[j]);if(v.gate)return 0;if(t.length===1)return 1;return +(t.every(x=>x===t[0]))}
function coeff(v,sel){let c=[0n,0n],q=v.edges.length;for(let x=0;x<1<<q;x++)c[local(v,x)]+=BigInt((pop(x&sel)&1)?-1:1)*(4n/(1n<<BigInt(Math.min(q,2))))*(q===3?1n:1n); // q=3 requires scale 8, corrected below
return c}
function scaled(v,sel){let c=[0n,0n],q=v.edges.length;for(let x=0;x<1<<q;x++)c[local(v,x)]+=BigInt((pop(x&sel)&1)?-1:1)*(8n>>BigInt(q));return c}
function brute(vs,m,pins){let out=Array(vs.length+1).fill(0n),visits=0;for(let x=0;x<1<<m;x++){if(pins.some(([i,b])=>((x>>i)&1)!==b))continue;let e=0;for(const v of vs){let mask=v.edges.reduce((a,i,j)=>a|(((x>>i)&1)<<j),0);e+=local(v,mask);visits++}out[e]++}return {out,visits}}
function dual(vs,m,pins){let pin=new Map(pins),ends=Array.from({length:m},()=>[]);vs.forEach((v,i)=>v.edges.forEach((e,j)=>ends[e].push([i,j])));A(ends.every(e=>e.length===2),"edge");
let free=Array.from({length:m},(_,i)=>i).filter(i=>!pin.has(i)),out=Array(vs.length+1).fill(0n),terms=0,products=0;
for(let z=0;z<1<<free.length;z++)for(let a=0;a<1<<(2*pins.length);a++){let sel=vs.map(()=>0),sign=1n;free.forEach((e,i)=>{if(z>>i&1)for(const [v,j] of ends[e])sel[v]|=1<<j});pins.forEach(([e,b],i)=>ends[e].forEach(([v,j],k)=>{if(a>>(2*i+k)&1){sel[v]|=1<<j;if(b)sign=-sign}}));if(sel.some(x=>pop(x)&1))continue;terms++;let prod=[sign];vs.forEach((v,i)=>{prod=conv(prod,scaled(v,sel[i]));products++});prod.forEach((x,i)=>out[i]+=x)}
let divisor=8n**BigInt(vs.length),factor=1n<<BigInt(free.length);out=out.map(x=>{A((x*factor)%divisor===0n,"divisibility");let y=x*factor/divisor;A(y>=0n,"nonnegative");return y});return {out,terms,products}}
let controls=0,comparisons=0,visits=0,terms=0,products=0;
for(let n=3;n<=8;n++)for(let sample=0;sample<15;sample++){let edges=Array.from({length:n},(_,i)=>[i,(i+1)%n]),deg=Array(n).fill(2);for(let i=0;i<n;i++)if(deg[i]<3&&rand(2)){let j=rand(n);if(i!==j&&deg[j]<3){edges.push([i,j]);deg[i]++;deg[j]++}}let vs=Array.from({length:n},(_,i)=>{let es=edges.flatMap((e,j)=>e.includes(i)?[j]:[]);return {edges:es,sign:es.map(()=>rand(2)),gate:es.length===2&&rand(3)===0}});for(let q=0;q<=2;q++){let pins=Array.from({length:q},(_,i)=>[i,rand(2)]),a=brute(vs,edges.length,pins),b=dual(vs,edges.length,pins);A(a.out.every((x,i)=>x===b.out[i]),"dual mismatch");controls++;comparisons+=a.out.length;visits+=a.visits;terms+=b.terms;products+=b.products}}
function choose(n,k){if(k<0||k>n)return 0n;let a=1n;for(let i=1;i<=k;i++)a=a*BigInt(n-i+1)/BigInt(i);return a}
function cycle(k,g,s){return Array.from({length:k+1},(_,e)=>{let a=(1n<<BigInt(g))*choose(k-g,e);if(g===0)a+=BigInt((s^ (e&1))?-1:1)*choose(k,e);return a})}
let wide=0;for(let k of [4,8,16,32,64,128,256,512])for(let s of [0,1])for(let g of [0,1,k/2,k]){let a=cycle(k,g,s);A(a.every(x=>x>=0n)&&a.reduce((x,y)=>x+y,0n)===1n<<BigInt(k),"cycle total");A(a[0]===(g?(1n<<BigInt(g)):s?0n:2n),"cycle sat");wide++}
return {controls,coefficientComparisons:comparisons,bruteFactorVisits:visits,acceptedDualTerms:terms,polynomialProducts:products,wideCycleChecks:wide,scope:"finite check uses exhaustive raw edge masks for small graphs; production uses GF2 basis of affine incidence solutions; no full bit/CM measurements"}
}
console.log(JSON.stringify(run(),null,2));
