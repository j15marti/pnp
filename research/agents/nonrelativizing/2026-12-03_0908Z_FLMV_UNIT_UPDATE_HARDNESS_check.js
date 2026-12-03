// UHU-1 finite semantic regression (Node.js). No asymptotic benchmark.
"use strict";
function run(){
let codes=0,gateChecks=0,forcedBits=0,tableChecks=0,traceChecks=0,seed=192837465;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function check(x){if(!x)throw Error("discrepancy")}
const d=3,s=1,L=1<<d,cap=8;
const val=(id,base,gs,j)=>id<base.length?base[id]:id<base.length+j?gs[id-base.length]:0;
function ev(c,x){const base=[0,1,...Array.from({length:d},(_,i)=>(x>>i)&1)],gs=[];for(let j=0;j<c.g.length;j++){const [op,a,b]=c.g[j];gs.push((op>>(2*val(a,base,gs,j)+val(b,base,gs,j)))&1)}return [val(c.o,base,gs,gs.length),gs]}
function local(c,x,gs,j){const base=[0,1,...Array.from({length:d},(_,i)=>(x>>i)&1)];if(j>=gs.length)return true;const [op,a,b]=c.g[j];return gs[j]===((op>>(2*val(a,base,gs,j)+val(b,base,gs,j)))&1)}
function table(c){let t=0;for(let x=0;x<L;x++)t|=ev(c,x)[0]<<(L-1-x);return t}
const realized=new Set();
for(let op=0;op<16;op++)for(let a=0;a<cap;a++)for(let b=0;b<cap;b++)for(let o=0;o<cap;o++){const c={g:[[op,a,b]],o};codes++;realized.add(table(c));for(let x=0;x<L;x++)for(let z=0;z<2;z++){check(local(c,x,[z],0)===(z===ev(c,x)[1][0]));gateChecks++}}
const first=Array.from({length:1<<L},(_,i)=>i).find(i=>!realized.has(i));check(first!==undefined);
for(let t=0;t<1<<L;t++){const H=[...realized].every(v=>v!==t);const J=Array.from({length:t},(_,v)=>v).every(v=>realized.has(v));check((H&&J)===(t===first));tableChecks++;for(let x=0;x<L;x++)for(let b=0;b<2;b++){const bit=(t>>(L-1-x))&1;check((H&&J&&bit===b)===(t===first&&((first>>(L-1-x))&1)===b));forcedBits++}}
for(let z=0;z<1024;z++){const c={g:Array.from({length:2},()=>[rnd(16),rnd(8),rnd(8)]),o:rnd(8)};for(let x=0;x<L;x++)for(let g=0;g<4;g++){let gs=[g&1,(g>>1)&1];check([0,1].every(j=>local(c,x,gs,j))===gs.every((v,j)=>v===ev(c,x)[1][j]));gateChecks++}}
function chronological(events,init){let a=init.slice();for(const e of events){if(e.w)a[e.a]=e.v;else if(a[e.a]!==e.v)return false}return true}
function sorted(events,init){let a=-1,v=0;for(const e of events.map((e,i)=>({...e,i})).sort((a,b)=>a.a-b.a||a.i-b.i)){if(e.a!==a){a=e.a;v=init[a]}if(e.w)v=e.v;else if(v!==e.v)return false}return true}
for(let z=0;z<4096;z++){const init=Array.from({length:8},()=>rnd(2)),mem=init.slice(),events=[];for(let j=0;j<16;j++){const a=rnd(8),w=rnd(2),v=w?rnd(2):mem[a];events.push({a,w,v});if(w)mem[a]=v}check(chronological(events,init)&&sorted(events,init));traceChecks++;for(let j=0;j<events.length;j++){let bad=events.map((e,i)=>({...e,v:e.v^(i===j?1:0)}));check(chronological(bad,init)===sorted(bad,init));traceChecks++}}
return {codes,gateChecks,tableChecks,forcedBits,traceChecks,realized:realized.size,firstMissingTable:first,discrepancies:0}
}
if(typeof module!=="undefined")module.exports=run;
if(typeof require!=="undefined"&&require.main===module)console.log(JSON.stringify(run()));
