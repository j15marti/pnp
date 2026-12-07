'use strict';
function checker(){
let seed=4819; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const xor=(...ps)=>{let s=new Set();for(let p of ps)for(let m of p){if(s.has(m))s.delete(m);else s.add(m)}return [...s].sort((a,b)=>a-b)};
const mul=(a,b)=>xor(...a.flatMap(i=>b.map(j=>[i|j])));
const ev=(p,x)=>p.reduce((a,m)=>a^Number((x&m)===m),0);
const randomQ=n=>{let a=[0];for(let i=0;i<n;i++){a.push(1<<i);for(let j=0;j<i;j++)a.push((1<<i)|(1<<j));}return a.filter(()=>rand(17)<8)};
const phase=(p,n,k)=>{let z=Array.from({length:k},(_,i)=>1<<(n+i)),amp=1;while(true){let pair=null;for(let i=0;i<z.length;i++)for(let j=i+1;j<z.length;j++)if(p.includes(z[i]|z[j]))pair=[z[i],z[j]];if(!pair)break;let [u,v]=pair,a=p.filter(m=>(m&u)&&!(m&v)).map(m=>m^u),b=p.filter(m=>(m&v)&&!(m&u)).map(m=>m^v);p=xor(p.filter(m=>!(m&(u|v))),mul(a,b));z=z.filter(t=>t!==u&&t!==v);amp*=2}
let checks=z.map(u=>p.filter(m=>m&u).map(m=>m^u));let mask=z.reduce((a,b)=>a|b,0);return {amp:amp*2**z.length,p:p.filter(m=>!(m&mask)),checks}};
const val=(a,x)=>a.checks.some(q=>ev(q,x))?0:1-2*ev(a.p,x);
const assert=(b)=>{if(!b)throw Error("assertion failed")};
let counts={phase:0,fiber:0,projection:0,pattern:0,cubic:0};
for(let t=0;t<450;t++){let n=1+rand(4),k=rand(5),ell=1+rand(3),qs=Array.from({length:ell},()=>randomQ(n+k)),atoms=[];
for(let l=0;l<2**ell;l++){let p=xor(...qs.filter((_,i)=>(l>>i)&1)),a=phase(p,n,k);atoms.push(a);for(let x=0;x<2**n;x++){let s=0;for(let z=0;z<2**k;z++)s+=1-2*ev(p,x|(z<<n));assert(s===a.amp*val(a,x));counts.phase++}}
let actual=0,pred=0;for(let x=0;x<2**n;x++){let zc=0;for(let z=0;z<2**k;z++)if(qs.every(q=>!ev(q,x|(z<<n))))zc++;
let s=atoms.reduce((a,b)=>a+b.amp*val(b,x),0);assert(s===zc*2**ell);counts.fiber++;actual+=Number(zc>0);pred+=Number(s>0);counts.projection++}
assert(actual===pred);
if(ell<=2){let d=atoms.length-1,sum=0;for(let j=0;j<3**d;j++){let j0=j,u=[];for(let i=0;i<d;i++){u.push(j0%3-1);j0=Math.floor(j0/3)}if(atoms[0].amp+u.reduce((a,b,i)=>a+b*atoms[i+1].amp,0)<=0)continue;for(let x=0;x<2**n;x++){let f=1;for(let i=0;i<d;i++){let v=val(atoms[i+1],x),a=u[i];f*=a===0?1-v*v:(v*v+a*v)/2}sum+=f;counts.pattern++}}assert(sum===actual)}
}
for(let t=0;t<300;t++){let n=1+rand(5),ell=1+rand(5),qs=Array.from({length:ell},()=>randomQ(n));let Z=0,zeros=0;for(let x=0;x<2**n;x++){let v=qs.reduce((a,q,i)=>a|(ev(q,x)<<i),0);Z+=Number(v===0);for(let y=0;y<2**ell;y++){let z=v&y,p=0;while(z){p^=1;z&=z-1}zeros+=1-p}if(v){let b=v&-v;assert((v&b)!==0);counts.cubic++}}assert(zeros===2**(n+ell-1)+2**(ell-1)*Z);counts.cubic++}
return counts;
}
console.log(JSON.stringify(checker()));
