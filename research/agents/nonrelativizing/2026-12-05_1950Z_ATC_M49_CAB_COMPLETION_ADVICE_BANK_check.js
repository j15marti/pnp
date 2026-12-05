"use strict";
function check(){
let seed=20261205;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function pop(x){let z=0;while(x){x&=x-1;z++}return z}
function assert(b){if(!b)throw Error("assertion failed")}
function model(n){let es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)es.push([i,j]);let M=1<<es.length,champ=new Int16Array(M).fill(-1),base=new Int32Array(n),fib=Array.from({length:n},()=>[]);for(let y=0;y<n;y++)for(let e=0;e<es.length;e++)if(es[e][0]===y)base[y]|=1<<e;
for(let t=0;t<M;t++){let losers=0;for(let e=0;e<es.length;e++)losers|=1<<es[e][(t>>e)&1];for(let y=0;y<n;y++)if(!(losers>>y&1)){champ[t]=y;fib[y].push(t)}}return {n,es,M,champ,base,fib}}
function degree(a){a=Uint8Array.from(a);for(let b=1;b<a.length;b*=2)for(let j=0;j<a.length;j++)if(j&b)a[j]^=a[j^b];let d=-1;for(let j=0;j<a.length;j++)if(a[j])d=Math.max(d,pop(j));return d}
function policy(m,depth,quadratic){if(!depth)return {out:rand(m.n),d:0};let a=rand(m.M),b=quadratic?rand(m.M):0,l=policy(m,depth-1,quadratic),r=policy(m,depth-1,quadratic);return {a,b,l,r,d:(quadratic?2:1)+Math.max(l.d,r.d)}}
function ev(p,t){while(p.out===undefined){let b=(pop(p.a&t)&1)^((pop(p.b&t)&1)*(t&1));p=b?p.r:p.l}return p.out}
let c={banks:0,degreeChecks:0,sparseChecks:0,linearProbability:0,tight:0,signedChecks:0,coveredTargets:0};
function test(m,ps,linear=false){let vals=ps.map(p=>Array.from({length:m.M},(_,t)=>ev(p,t))),sum=ps.reduce((z,p)=>z+p.d,0),K=0;for(let i=0;i<ps.length;i++)for(let y=0;y<m.n;y++){assert(degree(vals[i].map(x=>+(x===y)))<=ps[i].d);c.degreeChecks++}
for(let y=0;y<m.n;y++){let bad=m.fib[y].filter(t=>!vals.some(v=>v[t]===y));if(!bad.length)K++;else {assert(bad.some(t=>pop(t^m.base[y])<=sum));c.sparseChecks++}if(linear){let good=m.fib[y].length-bad.length;c.coveredTargets+=good}}
assert(K<=sum+ps.length);c.banks++;
if(linear){let good=0;for(let y=0;y<m.n;y++)for(let t of m.fib[y])if(vals.some(v=>v[t]===y))good++;
assert(good<=m.fib[0].length*ps.reduce((z,p)=>z+2*p.d+1,0));c.linearProbability++}
// Authenticate signed verdicts using only leaves whose full promise fibers agree.
let lab=Array.from({length:m.n},(_,y)=>y%2),accept=vals.map((v,i)=>{let p=ps[i]; // output labels determined by actual full leaf paths
let leaf=(t)=>{let k=1;while(p.out===undefined){let b=(pop(p.a&t)&1)^((pop(p.b&t)&1)*(t&1));k=2*k+b;p=b?p.r:p.l}p=ps[i];return k};
let masks=new Map();for(let t=0;t<m.M;t++)if(m.champ[t]>=0){let k=leaf(t);masks.set(k,(masks.get(k)||0)|(1<<lab[m.champ[t]]))}
let a=Array.from({length:m.M},(_,t)=>masks.get(leaf(t))===2?1:0);assert(degree(a)<=ps[i].d);return {a,masks,leaf}});
let positive=Array.from({length:m.M},(_,t)=>+accept.some(x=>x.a[t]));assert(degree(positive)<=sum);let complete=true;for(let t=0;t<m.M;t++)if(m.champ[t]>=0){let expected=lab[m.champ[t]];let covered=accept.some(x=>x.masks.get(x.leaf(t))===(1<<expected));if(!covered)complete=false;assert(!positive[t]||expected===1)}if(complete){assert(sum>=m.n-1);assert(degree(positive)>=m.n-1)}c.signedChecks++}
for(let n=2;n<=5;n++){let m=model(n);for(let i=0;i<220;i++){let k=1+rand(4),linear=i%2===0,ps=Array.from({length:k},()=>policy(m,rand(3),!linear));test(m,ps,linear)}
for(let D=0;D<n;D++){let groups=[];for(let a=0;a<n;a+=D+1)groups.push(Array.from({length:Math.min(D+1,n-a)},(_,i)=>a+i));for(let y=0;y<n;y++)for(let t of m.fib[y]){let group=groups.find(g=>g.includes(y)),candidate=group[0];for(let x of group.slice(1)){let e=m.es.findIndex(([u,v])=>u===Math.min(candidate,x)&&v===Math.max(candidate,x));let lost=m.es[e][(t>>e)&1];if(lost===candidate)candidate=x}assert(candidate===y);c.tight++}assert(groups.length*(D+1)>=n)}}
let m=model(3),one=[];for(let a=0;a<m.M;a++)for(let l=0;l<3;l++)for(let r=0;r<3;r++)one.push({a,b:0,d:1,l:{out:l,d:0},r:{out:r,d:0}});for(let i=0;i<one.length;i++)for(let j=i;j<one.length;j++)test(m,[one[i],one[j]],true);
return c
}
console.log(JSON.stringify(check(),null,2));
